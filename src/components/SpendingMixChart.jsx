import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function SpendingMixChart({ data }) {
  const values = Array.isArray(data?.data) ? data.data : [0, 0, 0];
  const total = values.reduce((sum, val) => sum + Number(val || 0), 0);
  const formattedTotal =
    total >= 1000 ? `₹${(total / 1000).toFixed(1)}k` : `₹${Math.round(total)}`;

  const chartData = {
    labels: data?.labels || ['Needs', 'Wants', 'Investments'],
    datasets: [
      {
        data: values,
        backgroundColor: data?.colors || ['#3b82f6', '#f43f5e', '#10b981'],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const options = {
    cutout: '70%',
    plugins: {
      legend: {
        position: 'right',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: {
            family: "'Inter', sans-serif",
            size: 12,
          },
        },
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div style={{ height: '240px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, position: 'relative' }}>
        <Doughnut data={chartData} options={options} />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '34%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: '11px', color: '#64748b' }}>Total</div>
          <div style={{ fontSize: '17px', fontWeight: 'bold', color: '#0f172a' }}>{formattedTotal}</div>
        </div>
      </div>
    </div>
  );
}
