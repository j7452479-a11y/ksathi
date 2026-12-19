import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function SafetyDial({ ddsb, liquidSavings, shortTermDebt, avgDailyEssential, targetDays = 180 }) {
  let color = '#f43f5e';
  let badgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
  let label = 'Critical Buffer';

  if (ddsb >= 15) {
    color = '#10b981';
    badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    label = 'Healthy Buffer';
  } else if (ddsb >= 5) {
    color = '#f59e0b';
    badgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
    label = 'Caution Buffer';
  }

  const gaugeData = {
    labels: ['Runway', 'Remaining'],
    datasets: [
      {
        data: [Math.min(ddsb, targetDays), Math.max(0, targetDays - ddsb)],
        backgroundColor: [color, '#e2e8f0'],
        borderWidth: 0,
        circumference: 200,
        rotation: 260,
        borderRadius: 12,
      },
    ],
  };

  return (
    <div className="flex flex-col h-full">
      <div className="mb-2">
        <h3 className="text-[15px] font-bold text-slate-900">Crisis Days Covered</h3>
        {typeof liquidSavings === 'number' && typeof shortTermDebt === 'number' && (
          <p className="text-xs text-slate-500 mt-0.5">
            Liquid ₹{liquidSavings.toLocaleString('en-IN')} − Debt ₹{shortTermDebt.toLocaleString('en-IN')}
          </p>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center py-2">
        <div className="relative w-[190px] h-[125px]">
          <Doughnut
            data={gaugeData}
            options={{
              cutout: '82%',
              maintainAspectRatio: false,
              plugins: { legend: { display: false }, tooltip: { enabled: false } },
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-3 pointer-events-none">
            <div className="text-3xl font-extrabold text-slate-900 leading-none">{ddsb}</div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              OF {targetDays} DAYS
            </div>
          </div>
        </div>

        <span className={`mt-2 text-[11px] font-semibold px-3 py-1 rounded-full border ${badgeClass}`}>
          {label}
        </span>

        {typeof avgDailyEssential === 'number' && (
          <p className="text-xs text-slate-500 mt-3">
            Daily essential burn: <strong className="text-slate-700">₹{avgDailyEssential.toLocaleString('en-IN')}</strong>
          </p>
        )}
      </div>
    </div>
  );
}
