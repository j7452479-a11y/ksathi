import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function SpendingMixChart({ data }) {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        data: data.data,
        backgroundColor: data.colors,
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
          padding: 20,
          font: {
            family: "'Inter', sans-serif",
            size: 12
          }
        }
      }
    },
    maintainAspectRatio: false
  };

  return (
    <div className="card" style={{ height: '300px', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ fontSize: '16px', marginBottom: '20px' }}>Spending Mix</h3>
      <div style={{ flex: 1, position: 'relative' }}>
         <Doughnut data={chartData} options={options} />
         {/* Center Text Overlay */}
         <div style={{
            position: 'absolute',
            top: '50%',
            left: '35%', /* Approx adjustment for legend on right */
            transform: 'translate(-50%, -50%)',
            textAlign: 'center'
         }}>
           <div style={{ fontSize: '12px', color: '#888' }}>Total</div>
           <div style={{ fontSize: '18px', fontWeight: 'bold' }}>₹15.4k</div>
         </div>
      </div>
    </div>
  );
}
