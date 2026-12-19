import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function SafetyDial({ ddsb }) {
  // Logic: <5 Red, 5-9 Yellow, 10+ Green
  let color = '#ef4444'; // Red
  if (ddsb >= 10) color = '#22c55e'; // Green
  else if (ddsb >= 5) color = '#eab308'; // Yellow

  const maxVal = 30; // 30 days scale
  const gaugeData = {
    labels: ['Runway', 'Empty'],
    datasets: [
      {
        data: [Math.min(ddsb, maxVal), Math.max(0, maxVal - ddsb)],
        backgroundColor: [color, '#e2e8f0'],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
        borderRadius: 10,
      },
    ],
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      position: 'relative',
      height: '260px',
      width: '100%'
    }}>
      <h3 style={{ fontSize: '18px', marginBottom: '10px', color: 'var(--text-secondary)' }}>Safety Shield</h3>
      
      <div style={{ width: '220px', height: '110px', position: 'relative' }}>
         <Doughnut 
            data={gaugeData} 
            options={{ 
               cutout: '85%', 
               maintainAspectRatio: false, 
               plugins: { legend: { display: false }, tooltip: { enabled: false } } 
            }} 
         />
         {/* Center Text */}
         <div style={{ position: 'absolute', bottom: '10px', width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: '42px', fontWeight: '800', color: color, lineHeight: '1' }}>{ddsb}</div>
            <div style={{ fontSize: '12px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px' }}>Days Safety</div>
         </div>
      </div>
      
      <div style={{ marginTop: '20px', textAlign: 'center', maxWidth: '80%' }}>
         <p style={{ fontSize: '14px', color: '#475569' }}>
           {ddsb < 5 ? "⚠️ Critical! Resume essentials only." : 
            ddsb < 10 ? "⚠️ Caution. Build your buffer." : 
            "✅ Safe Zone. You are protected."}
         </p>
      </div>
    </div>
  );
}
