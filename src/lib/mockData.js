export const userData = {
  name: "Aditi Sharma",
  liquidSavings: 154000,
  shortTermDebt: 12000,
  avgDailyEssential: 850,
  targetDays: 180, // 6 months goal
  
  spendingMix: {
    labels: ['Needs', 'Wants', 'Savings'],
    data: [60, 25, 15],
    colors: ['#4169E1', '#E74C3C', '#2ECC71']
  },
  
  recentTransactions: [
    { id: 1, merchant: "Reliance Fresh", amount: 1240, category: "Groceries", type: "Needs", date: "Today, 10:30 AM" },
    { id: 2, merchant: "Uber Ride", amount: 350, category: "Transport", type: "Needs", date: "Yesterday, 6:15 PM" },
    { id: 3, merchant: "Starbucks", amount: 450, category: "Dining", type: "Wants", date: "Yesterday, 9:00 AM" },
    { id: 4, merchant: "HDFC EMI", amount: 5000, category: "Loans", type: "Needs", date: "Oct 22" },
    { id: 5, merchant: "Amazon", amount: 1299, category: "Shopping", type: "Wants", date: "Oct 21" },
  ],
  
  goals: [
    { id: 1, name: "Emergency Fund", target: 50000, current: 20000, color: "#2ECC71" },
    { id: 2, name: "Debt Repayment", target: 100000, current: 5000, color: "#E74C3C" }
  ],
  
  assets: [
    { id: 1, asset_type: 'digital_gold', quantity: 2.5, current_value: 15000, purchase_price: 12000, created_date: '2023-10-01' },
    { id: 2, asset_type: 'liquid_fund', current_value: 25000, purchase_price: 24000, created_date: '2023-11-15' },
    { id: 3, asset_type: 'digital_gold', quantity: 1.0, current_value: 6200, purchase_price: 6000, created_date: '2023-12-05' }
  ]
};
