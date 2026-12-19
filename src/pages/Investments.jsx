import { useState } from 'react';
import { ShieldCheck, TrendingUp, Coins, Sparkles } from 'lucide-react';
import { useUser } from '../hooks/useUser';

export default function Investments() {
  const { state, addTransaction } = useUser();
  const { data } = state;
  const [activeTab, setActiveTab] = useState('all');

  if (!data) return <div className="p-8 text-center text-slate-500">Loading investments...</div>;

  const assets = data.assets || [];
  const totalValue = assets.reduce((sum, a) => sum + Number(a.current_value || 0), 0);
  const totalInvested = assets.reduce((sum, a) => sum + Number(a.purchase_price || 0), 0);
  const totalGain = totalValue - totalInvested;

  const ddsb = Math.max(
    0,
    Math.floor(
      (Number(data.liquidSavings || 0) - Number(data.shortTermDebt || 0)) /
        Math.max(1, Number(data.avgDailyEssential || 1))
    )
  );

  const filtered = activeTab === 'all' ? assets : assets.filter((a) => a.asset_type === activeTab);

  return (
    <div className="flex flex-col gap-5 pb-20">
      {/* Solid Emerald WealthGrowth Banner */}
      <section className="rounded-2xl bg-emerald-600 text-white p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 flex items-center gap-1.5 mb-1.5">
            <Sparkles size={13} />
            WealthGrowth Eligible · {ddsb} Crisis Days Covered
          </div>
          <h2 className="text-xl font-bold">
            {ddsb >= 15 ? 'Liquid Fund Micro-Topup Ready' : 'Digital Gold Round-up Ready'}
          </h2>
          <p className="text-xs text-emerald-50 mt-1">
            With {ddsb} Crisis Days Covered, you can park a ₹200 Liquid Fund top-up to keep your Emergency Fund growing steadily.
          </p>
        </div>
        <button
          onClick={() =>
            addTransaction({
              merchant: 'Parag Parikh Liquid Fund',
              amount: 200,
              category: 'Investments',
              type: 'Investments',
              date: 'Today',
            })
          }
          className="px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-bold border-0 shrink-0"
        >
          Log ₹200 Liquid Fund
        </button>
      </section>

      {/* 3 Portfolio KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Current Portfolio Value</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹{totalValue.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Total Invested</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹{totalInvested.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Unrealized Gain</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {totalGain >= 0 ? '+' : ''}₹{totalGain.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Assets Header + Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1">
        <h3 className="text-[15px] font-bold text-slate-900">Your Assets</h3>
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 gap-1 w-fit">
          {[
            { id: 'all', label: 'All' },
            { id: 'digital_gold', label: 'Digital Gold' },
            { id: 'liquid_fund', label: 'Liquid Fund' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border-0 transition-colors ${
                activeTab === tab.id ? 'bg-[#0b1220] text-white' : 'bg-transparent text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Asset Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((asset) => {
          const isLiquid = asset.asset_type === 'liquid_fund';
          const retPct =
            asset.purchase_price > 0
              ? (((asset.current_value - asset.purchase_price) / asset.purchase_price) * 100).toFixed(1)
              : '0.0';

          return (
            <div key={asset.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    {isLiquid ? <ShieldCheck size={19} /> : <Coins size={19} />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {isLiquid ? 'Parag Parikh Liquid Fund (Direct)' : 'SafeGold 24K Digital Gold'}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {isLiquid
                        ? 'Low Risk · Instant T+1'
                        : `Moderate · ${asset.quantity || 1}g 24K gold round-ups`}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
                  <TrendingUp size={11} /> +{retPct}%
                </span>
              </div>

              <p className="text-xs text-slate-600">
                {isLiquid
                  ? 'Parking buffer for your Emergency Fund and Crisis Days cushion.'
                  : 'Micro-savings from your ₹100–₹250 weekday coffee & snack round-ups.'}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Current Value</div>
                  <div className="text-base font-extrabold text-slate-900">
                    ₹{Number(asset.current_value || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Invested</div>
                  <div className="text-base font-extrabold text-slate-900">
                    ₹{Number(asset.purchase_price || 0).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
