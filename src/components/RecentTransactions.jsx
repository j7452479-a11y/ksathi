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

export default function RecentTransactions({ transactions = [], onViewAll }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Latest Activity</span>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="bg-transparent text-primary text-xs font-semibold hover:underline"
          >
            View All
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3.5">
        {transactions.slice(0, 6).map((tx) => {
          const Icon = CATEGORY_ICONS[tx.category] || ShoppingBag;

          return (
            <div key={tx.id} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600 shrink-0">
                  <Icon size={18} />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900 truncate">{tx.merchant}</div>
                  <div className="text-xs text-slate-500 truncate">
                    {tx.date} • {tx.category}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div
                  className={`font-semibold text-sm ${
                    tx.type === 'Wants' ? 'text-rose-600' : tx.type === 'Investments' ? 'text-emerald-600' : 'text-slate-900'
                  }`}
                >
                  {tx.type === 'Investments' ? '+' : '-'}₹{Number(tx.amount || 0).toLocaleString('en-IN')}
                </div>
                {tx.type === 'Wants' && (
                  <div className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded inline-block">
                    Wants
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
