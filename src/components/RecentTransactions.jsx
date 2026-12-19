import { Coffee, ShoppingBag, Zap, CreditCard, HeartPulse, Car, TrendingUp } from 'lucide-react';

const CATEGORY_ICONS = {
  'Food & Dining': Coffee,
  Groceries: ShoppingBag,
  Transport: Car,
  'Bills & Utilities': Zap,
  Utilities: Zap,
  Shopping: ShoppingBag,
  Health: HeartPulse,
  Loans: CreditCard,
  Investments: TrendingUp,
};

export default function RecentTransactions({ transactions = [], onAddClick }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[15px] font-bold text-slate-900">Recent Transactions</h3>
        {onAddClick && (
          <button
            onClick={onAddClick}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-transparent border-0"
          >
            + Log Spend
          </button>
        )}
      </div>

      <div className="divide-y divide-slate-100">
        {transactions.slice(0, 8).map((tx) => {
          const Icon = CATEGORY_ICONS[tx.category] || ShoppingBag;
          const badgeStyle =
            tx.type === 'Wants'
              ? 'bg-rose-50 text-rose-600'
              : tx.type === 'Investments'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-blue-50 text-blue-700';

          return (
            <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Icon size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">{tx.merchant}</div>
                  <div className="text-xs text-slate-500 truncate">
                    {tx.category} · {tx.date}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-sm font-bold text-slate-900">
                  {tx.type === 'Investments' ? '+' : '-'}₹{Number(tx.amount || 0).toLocaleString('en-IN')}
                </div>
                <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 ${badgeStyle}`}>
                  {tx.type || 'Needs'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
