import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { Users, Heart } from 'lucide-react';
import { useUser } from '../hooks/useUser';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function FamilyTracking() {
  const { state } = useUser();
  const { data } = state;

  if (!data) return <div className="p-8 text-center text-slate-500">Loading family data...</div>;

  const members = [
    { initials: 'AS', name: data.name || 'Aditi Sharma', role: 'You (Lead)', amount: '₹4,500/mo', bg: 'bg-emerald-600' },
    { initials: 'RS', name: 'Rajesh Sharma', role: 'Father (Pune)', amount: '₹3,000/mo', bg: 'bg-blue-600' },
    { initials: 'SS', name: 'Sunita Sharma', role: 'Mother (Pune)', amount: '₹2,000/mo', bg: 'bg-indigo-600' },
  ];

  const medGoal = data.goals?.find((g) => /medical/i.test(g.name)) || {
    name: 'Parents Medical Buffer',
    current: 9500,
    target: 25000,
  };
  const medPct = Math.min(100, Math.round((medGoal.current / Math.max(1, medGoal.target)) * 100));

  const radarData = {
    labels: ['Groceries', 'Health', 'Food & Dining', 'Bills & Utilities', 'Transport'],
    datasets: [
      {
        label: 'Household Spend (₹)',
        data: [3250, 1820, 3171, 14150, 1180],
        backgroundColor: 'rgba(16, 185, 129, 0.22)',
        borderColor: '#10b981',
        borderWidth: 2,
        pointBackgroundColor: '#059669',
        pointRadius: 3,
      },
    ],
  };

  return (
    <div className="flex flex-col gap-5 pb-20">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Family Circle</h2>
        <p className="text-xs text-slate-500 mt-0.5">Shared buffers and household spending areas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Users size={16} className="text-slate-500" /> Members
            </h3>
            <div className="divide-y divide-slate-100">
              {members.map((m) => (
                <div key={m.initials} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full ${m.bg} text-white text-xs font-bold flex items-center justify-center`}>
                      {m.initials}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.role}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-900">{m.amount}</div>
                    <div className="text-[11px] text-slate-400">Shared pool</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5 mb-2">
              <Heart size={12} /> Shared Family Goals
            </div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-900">{medGoal.name}</span>
              <span className="text-blue-700">
                ₹{medGoal.current.toLocaleString('en-IN')} / ₹{medGoal.target.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-2 bg-blue-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-blue-600" style={{ width: `${medPct}%` }} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
          <h3 className="text-sm font-bold text-slate-900">Household Spending Areas</h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-3">Distribution across core categories in ₹</p>
          <div className="flex-1 min-h-[260px] flex items-center justify-center">
            <Radar
              data={radarData}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { r: { ticks: { display: false }, grid: { color: '#e2e8f0' } } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
