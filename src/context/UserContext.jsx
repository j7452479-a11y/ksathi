import { useEffect, useReducer, useRef } from 'react';
import { UserContext } from './UserContextDefinition';
import { dataService, normalizeUserDoc } from '../services/dataService';
import { authService } from '../services/authService';
import { apiService } from '../services/apiService';
import { userData as defaultData } from '../lib/mockData';
import toast, { Toaster } from 'react-hot-toast';

const initialState = {
  user: null,
  data: null,
  loading: true,
  error: null,
  dataSource: 'loading',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_DATA':
      return { ...state, data: action.payload, error: null, dataSource: action.source || state.dataSource };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function UserProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const usingFallbackRef = useRef(false);

  useEffect(() => {
    let unsubscribe;

    const loadFallbackProfile = async (userId) => {
      if (usingFallbackRef.current) return;
      usingFallbackRef.current = true;
      try {
        const res = await apiService.getProfile(userId);
        if (res?.profile) {
          dispatch({ type: 'SET_DATA', payload: normalizeUserDoc(res.profile), source: res.source || 'backend' });
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }
      } catch {
        // Fall through to bundled default demo profile
      }
      dispatch({ type: 'SET_DATA', payload: defaultData, source: 'demo' });
      dispatch({ type: 'SET_LOADING', payload: false });
    };

    const init = async () => {
      try {
        const user = await authService.getCurrentUser();
        dispatch({ type: 'SET_USER', payload: user });

        if (user?.id) {
          unsubscribe = dataService.subscribeToUserData(
            user.id,
            (data) => {
              usingFallbackRef.current = false;
              dispatch({ type: 'SET_DATA', payload: data, source: 'firestore' });
              dispatch({ type: 'SET_LOADING', payload: false });
            },
            (error) => {
              console.warn('Firestore unavailable, using backend profile fallback:', error?.message || error);
              loadFallbackProfile(user.id);
            }
          );
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } catch {
        await loadFallbackProfile('user-123');
      }
    };
    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    try {
      const user = await authService.login(email, password);
      dispatch({ type: 'SET_USER', payload: user });
      toast.success('Welcome back!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const logout = async () => {
    await authService.logout();
    dispatch({ type: 'SET_USER', payload: null });
    toast.success('Logged out successfully');
  };

  const addTransaction = async (tx) => {
    try {
      const userId = state.user?.id || 'user-123';

      // 1. Pre-spend behavioral check powered by Hindsight Cloud + Groq
      const agentResponse = await apiService.evaluateSpend({
        userId,
        amount: tx.amount,
        category: tx.category,
        merchant: tx.merchant,
        type: tx.type,
      });

      if (agentResponse?.action === 'BLOCK') {
        toast.error(agentResponse.message, { icon: '🛑' });
        return agentResponse;
      }

      if (agentResponse?.action === 'NUDGE') {
        toast(agentResponse.text, {
          icon: agentResponse.usedMemory ? '🧠' : '🤔',
          duration: 7000,
          style: { background: '#EFF6FF', border: '1px solid #93C5FD', color: '#1E3A8A' },
        });
      }

      // 2. Persist locally (fallback mode) or to Firestore
      if (state.dataSource === 'firestore') {
        await dataService.addTransaction(userId, tx);
      } else {
        const current = state.data || defaultData;
        const newTx = { ...tx, id: Date.now() };
        const mix = {
          labels: [...current.spendingMix.labels],
          data: [...current.spendingMix.data],
          colors: [...current.spendingMix.colors],
        };
        if (tx.type === 'Needs') mix.data[0] += tx.amount;
        else if (tx.type === 'Wants') mix.data[1] += tx.amount;
        else mix.data[2] += tx.amount;

        dispatch({
          type: 'SET_DATA',
          payload: {
            ...current,
            recentTransactions: [newTx, ...current.recentTransactions].slice(0, 50),
            spendingMix: mix,
            liquidSavings: Math.max(0, current.liquidSavings - tx.amount),
          },
          source: state.dataSource,
        });
      }

      // 3. Retain in Hindsight Cloud memory bank so future nudges learn
      try {
        await apiService.retainMemory({
          userId,
          content: `User logged a ${tx.type} spend: ₹${tx.amount} at ${tx.merchant} (${tx.category}).`,
          context: 'transaction',
          tags: ['transaction', tx.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'), tx.type.toLowerCase()],
        });
      } catch {
        // Non-blocking if backend is temporarily offline
      }

      toast.success('Spend logged!');
      return agentResponse;
    } catch {
      toast.error('Failed to log spend');
      return null;
    }
  };

  const addGoal = async (goal) => {
    try {
      const userId = state.user?.id || 'user-123';
      if (state.dataSource === 'firestore') {
        await dataService.addGoal(userId, goal);
      } else {
        const current = state.data || defaultData;
        dispatch({
          type: 'SET_DATA',
          payload: {
            ...current,
            goals: [...current.goals, { ...goal, id: Date.now(), current: 0 }],
          },
          source: state.dataSource,
        });
      }
      toast.success('New goal created!');
    } catch {
      toast.error('Failed to create goal');
    }
  };

  const updateGoal = async (id, amount) => {
    try {
      const userId = state.user?.id || 'user-123';
      if (state.dataSource === 'firestore') {
        await dataService.updateGoal(userId, id, amount);
      } else {
        const current = state.data || defaultData;
        dispatch({
          type: 'SET_DATA',
          payload: {
            ...current,
            goals: current.goals.map((g) => (g.id === id ? { ...g, current: g.current + amount } : g)),
            liquidSavings: Math.max(0, current.liquidSavings - amount),
          },
          source: state.dataSource,
        });
      }
      toast.success('Funds added to goal!');
    } catch {
      toast.error('Failed to update goal');
    }
  };

  return (
    <UserContext.Provider
      value={{
        state,
        login,
        logout,
        addTransaction,
        addGoal,
        updateGoal,
      }}
    >
      <Toaster position="top-center" />
      {children}
    </UserContext.Provider>
  );
}
