export const userData = {
  id: 'user-123',
  name: 'Aditi Sharma',
  liquidSavings: 48000,
  shortTermDebt: 18000,
  avgDailyEssential: 1000,
  currentDDSB: 30,
  targetDays: 180,
  nudgeWeight: 0.55,

  spendingMix: {
    labels: ['Needs', 'Wants', 'Investments'],
    data: [18400, 7950, 9200],
    colors: ['#3b82f6', '#f43f5e', '#10b981'],
  },

  recentTransactions: [
    { id: 101, merchant: 'Reliance Fresh', amount: 1420, category: 'Groceries', type: 'Needs', date: 'Today, 10:15 AM' },
    { id: 102, merchant: 'Zomato', amount: 680, category: 'Food & Dining', type: 'Wants', date: 'Yesterday, 11:22 PM' },
    { id: 103, merchant: 'Uber Auto', amount: 190, category: 'Transport', type: 'Needs', date: 'Yesterday, 6:40 PM' },
    { id: 104, merchant: 'Chai Point', amount: 140, category: 'Food & Dining', type: 'Wants', date: '2 days ago, 4:30 PM' },
    { id: 105, merchant: 'Apollo Pharmacy', amount: 950, category: 'Health', type: 'Needs', date: '3 days ago, 7:10 PM' },
  ],

  goals: [
    { id: 1, name: 'Emergency Fund', target: 50000, current: 22000, color: '#10b981', priority: 'High' },
    { id: 2, name: 'Credit Card Debt', target: 30000, current: 12000, color: '#f43f5e', priority: 'High' },
    { id: 3, name: 'Parents Medical Buffer', target: 25000, current: 9500, color: '#3b82f6', priority: 'Medium' },
  ],

  assets: [
    { id: 1, asset_type: 'digital_gold', quantity: 2.5, current_value: 15500, purchase_price: 12400, created_date: '2026-09-10' },
    { id: 2, asset_type: 'liquid_fund', current_value: 25000, purchase_price: 23900, created_date: '2026-10-15' },
    { id: 3, asset_type: 'digital_gold', quantity: 1.0, current_value: 6200, purchase_price: 6000, created_date: '2026-11-28' },
  ],
  nudges: [],
};
