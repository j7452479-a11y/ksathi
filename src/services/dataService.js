import { storageAdapter } from './storageAdapter';
import { userData as initialMockData } from '../lib/mockData';

const DB_KEY = 'kuber_saathi_db_v1';

export const dataService = {
  // Initialize DB if empty
  init: async () => {
    const existing = await storageAdapter.get(DB_KEY);
    if (!existing) {
      console.log("Seeding Database...");
      await storageAdapter.set(DB_KEY, initialMockData);
      return initialMockData;
    }
    return existing;
  },

  getData: async () => {
    return await storageAdapter.get(DB_KEY);
  },

  saveData: async (newData) => {
    return await storageAdapter.set(DB_KEY, newData);
  },
  
  // Specific Actions
  addTransaction: async (transaction) => {
    const data = await dataService.getData();
    if (!data) return null;
    
    // Add transaction
    const newTx = { ...transaction, id: Date.now() };
    const updatedTransactions = [newTx, ...data.recentTransactions];
    
    // Update Savings/Limit logic could go here
    // For now, just update the list
    const updatedData = { ...data, recentTransactions: updatedTransactions };
    
    // Update Spending Mix logic?
    // Simplified: adjust spending mix numbers slightly
    if (transaction.type === 'Needs') {
       updatedData.spendingMix.data[0] += transaction.amount;
    } else if (transaction.type === 'Wants') {
       updatedData.spendingMix.data[1] += transaction.amount;
    }
    
    await dataService.saveData(updatedData);
    return updatedData;
  },
  
  addGoal: async (goal) => {
     const data = await dataService.getData();
     const newGoal = { ...goal, id: Date.now(), current: 0 };
     const updatedData = { ...data, goals: [...data.goals, newGoal] };
     await dataService.saveData(updatedData);
     return updatedData;
  },
  
  updateGoal: async (goalId, amount) => {
     const data = await dataService.getData();
     const updatedGoals = data.goals.map(g => {
        if (g.id === goalId) {
           return { ...g, current: g.current + amount };
        }
        return g;
     });
     // deduct from liquid savings?
     const updatedData = { 
        ...data, 
        goals: updatedGoals,
        liquidSavings: data.liquidSavings - amount
     };
     await dataService.saveData(updatedData);
     return updatedData;
  }
};
