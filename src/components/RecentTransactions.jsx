import { ArrowUpRight, ArrowDownLeft, Coffee, ShoppingBag, Zap, CreditCard } from 'lucide-react';

const CATEGORY_ICONS = {
  'Food & Dining': Coffee,
  'Groceries': ShoppingBag,
  'Transport': Zap, // Placeholder
  'Utilities': Zap,
  'Shopping': ShoppingBag,
  'Loans': CreditCard
};

export default function RecentTransactions({ transactions }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>Recent Transactions</h3>
        <button style={{ background: 'transparent', color: 'var(--primary)', fontWeight: '500' }}>View All</button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {transactions.map((tx) => {
          // const Icon = CATEGORY_ICONS[tx.category] || ShoppingBag;

          
          return (
            <div key={tx.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  padding: '10px', 
                  borderRadius: '12px', 
                  background: '#F1F5F9',
                  color: '#64748B'
                }}>
                  <ShoppingBag size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px' }}>{tx.merchant}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tx.date} • {tx.category}</div>
                </div>
              </div>
              
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '600', color: tx.type === 'Wants' ? 'var(--danger)' : 'var(--text-primary)' }}>
                  -₹{tx.amount.toLocaleString('en-IN')}
                </div>
                 {tx.type === 'Wants' && <div style={{ fontSize: '10px', color: 'var(--danger)', background: '#fee2e2', padding: '2px 6px', borderRadius: '4px', display: 'inline-block' }}>Impulse?</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
