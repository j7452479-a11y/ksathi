import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function SpendingMixChart({ data }) {
  const values = Array.isArray(data?.data) ? data.data : [0, 0, 0];
  const labels = data?.labels || ['Needs', 'Wants', 'Investments'];
  const colors = data?.colors || ['#3b82f6', '#f43f5e', '#10b981'];
  const total = values.reduce((sum, val) => sum + Number(val || 0), 0);

  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 4,
      },
    ],
  };

  return (
    <div className="flex flex-col h-full">
      <div className="mb-2">
        <h3 className="text-[15px] font-bold text-slate-900">Spending Mix</h3>
        <p className="text-xs text-slate-500 mt-0.5">Total: ₹{Math.round(total).toLocaleString('en-IN')}</p>
      </div>

      <div className="h-[140px] flex items-center justify-center my-2">
        <Doughnut
          data={chartData}
          options={{
            cutout: '66%',
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
          }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 mt-auto pt-2">
        {labels.map((label, idx) => (
          <div key={label} className="rounded-xl border border-slate-100 bg-slate-50/70 px-2 py-2 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '9999px',
                  display: 'inline-block',
                  backgroundColor: colors[idx] || '#64748b',
                }}
              />
              {label}
            </div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">
              ₹{Number(values[idx] || 0).toLocaleString('en-IN')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
