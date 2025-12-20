import { useEffect, useReducer } from 'react';
import { UserContext } from './UserContextDefinition';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import { apiService } from '../services/apiService';
import toast, { Toaster } from 'react-hot-toast';

const initialState = {
  user: null,
  data: null,
  loading: true,
  error: null
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER': return { ...state, user: action.payload };
    case 'SET_DATA': return { ...state, data: action.payload };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SET_ERROR': return { ...state, error: action.payload };
    default: return state;
  }
}

export function UserProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Initialize Data
  useEffect(() => {
    const init = async () => {
      try {
        const user = await authService.getCurrentUser();
        dispatch({ type: 'SET_USER', payload: user });
        
        const data = await dataService.init();
        dispatch({ type: 'SET_DATA', payload: data });
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: err.message });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    init();
  }, []);

  // Actions
  const login = async (email, password) => {
    try {
      const user = await authService.login(email, password);
      dispatch({ type: 'SET_USER', payload: user });
      toast.success("Welcome back!");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const logout = async () => {
    await authService.logout();
    dispatch({ type: 'SET_USER', payload: null });
    toast.success("Logged out successfully");
  };

  const addTransaction = async (tx) => {
    try {
      // 1. Behavioral Check (Agentic Interception)
      const agentResponse = await apiService.evaluateSpend({
        userId: state.user?.id || 'guest',
        amount: tx.amount,
        category: tx.category,
        location: 'Start of Day' // Mock context
      });

      if (agentResponse?.action === 'BLOCK') {
        toast.error(agentResponse.message, { icon: '🛑' });
        return; // Stop transaction
      }

      if (agentResponse?.action === 'NUDGE') {
        toast(agentResponse.text, { 
           icon: '🤔', 
           duration: 6000,
           style: { background: '#FFF7ED', border: '1px solid #FDBA74', color: '#C2410C' }
        });
      }

      // 2. Commit Transaction
      const updatedData = await dataService.addTransaction(tx);
      dispatch({ type: 'SET_DATA', payload: updatedData });
      toast.success("Spend logged!");
    } catch {
      toast.error("Failed to log spend");
    }
  };
  
  const addGoal = async (goal) => {
     try {
        const updatedData = await dataService.addGoal(goal);
        dispatch({ type: 'SET_DATA', payload: updatedData });
        toast.success("New goal created!");
     } catch {
        toast.error("Failed to create goal");
     }
  };
  
  const updateGoal = async (id, amount) => {
     try {
        const updatedData = await dataService.updateGoal(id, amount);
        dispatch({ type: 'SET_DATA', payload: updatedData });
        toast.success("Funds added to goal!");
     } catch {
        toast.error("Failed to update goal");
     }
  };

  return (
    <UserContext.Provider value={{ 
      state, 
      login, 
      logout,
      addTransaction,
      addGoal,
      updateGoal
    }}>
      <Toaster position="top-center" />
      {children}
    </UserContext.Provider>
  );
}
