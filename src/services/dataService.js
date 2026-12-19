import { db } from '../lib/firebase';
import { doc, onSnapshot, updateDoc, arrayUnion, setDoc, getDoc } from 'firebase/firestore';
import { userData as defaultData } from '../lib/mockData';

function normalizeSpendingMix(rawMix) {
  if (!rawMix || !Array.isArray(rawMix.data)) return defaultData.spendingMix;
  const total = rawMix.data.reduce((sum, val) => sum + Number(val || 0), 0);
  if (total <= 105 && rawMix.data.length === 3) {
    return defaultData.spendingMix;
  }
  return rawMix;
}

export function normalizeUserDoc(raw) {
  if (!raw) return defaultData;
  return {
    ...defaultData,
    ...raw,
    shortTermDebt: Number(raw.shortTermDebt ?? raw.totalDebt ?? defaultData.shortTermDebt),
    avgDailyEssential: Math.max(1, Number(raw.avgDailyEssential ?? raw.avgDailyEssentialSpend ?? defaultData.avgDailyEssential)),
    liquidSavings: Number(raw.liquidSavings ?? defaultData.liquidSavings),
    spendingMix: normalizeSpendingMix(raw.spendingMix),
    goals: Array.isArray(raw.goals) && raw.goals.length > 0 ? raw.goals : defaultData.goals,
    recentTransactions: Array.isArray(raw.recentTransactions) ? raw.recentTransactions : defaultData.recentTransactions,
    assets: Array.isArray(raw.assets) ? raw.assets : defaultData.assets,
  };
}

export const dataService = {
  subscribeToUserData: (userId, callback, errorCallback) => {
    const userRef = doc(db, 'users', userId);

    return onSnapshot(
      userRef,
      (docSnap) => {
        if (docSnap.exists()) {
          callback(normalizeUserDoc(docSnap.data()));
        } else {
          setDoc(userRef, defaultData)
            .then(() => callback(defaultData))
            .catch((err) => {
              if (errorCallback) errorCallback(err);
            });
        }
      },
      (error) => {
        if (errorCallback) errorCallback(error);
      }
    );
  },

  addTransaction: async (userId, transaction) => {
    if (!userId) return null;
    const userRef = doc(db, 'users', userId);
    const newTx = { ...transaction, id: Date.now() };

    const docSnap = await getDoc(userRef);
    const data = docSnap.exists() ? normalizeUserDoc(docSnap.data()) : { ...defaultData };

    const spendingMix = {
      labels: [...data.spendingMix.labels],
      data: [...data.spendingMix.data],
      colors: [...data.spendingMix.colors],
    };

    if (transaction.type === 'Needs') spendingMix.data[0] += transaction.amount;
    else if (transaction.type === 'Wants') spendingMix.data[1] += transaction.amount;
    else spendingMix.data[2] += transaction.amount;

    const updated = {
      recentTransactions: [newTx, ...(data.recentTransactions || []).slice(0, 49)],
      spendingMix,
      liquidSavings: Math.max(0, data.liquidSavings - transaction.amount),
    };

    await updateDoc(userRef, updated);
    return { ...data, ...updated };
  },

  addGoal: async (userId, goal) => {
    const userRef = doc(db, 'users', userId);
    const newGoal = { ...goal, id: Date.now(), current: 0 };
    await updateDoc(userRef, {
      goals: arrayUnion(newGoal),
    });
  },

  updateGoal: async (userId, goalId, amount) => {
    const userRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userRef);
    const data = normalizeUserDoc(docSnap.data());

    const updatedGoals = data.goals.map((g) => {
      if (g.id === goalId) {
        return { ...g, current: g.current + amount };
      }
      return g;
    });

    await updateDoc(userRef, {
      goals: updatedGoals,
      liquidSavings: Math.max(0, data.liquidSavings - amount),
    });
  },
};
