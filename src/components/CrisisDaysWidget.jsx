import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

export default function CrisisDaysWidget({ savings, debt, dailySpend }) {
  // Logic: DDSB = (Total Liquid Savings - Immediate Short-term Debt) / Average Daily Essential Spending
  const runwayDays = Math.max(0, Math.floor((savings - debt) / dailySpend));
  const targetDays = 180; // Goal: 6 months
  const progress = Math.min(100, (runwayDays / targetDays) * 100);
  
  // Color based on safety
  const isCritical = runwayDays < 30;
  
  return (
    <div className="card" style={{ 
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
      border: '1px solid #eef2f6',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>CRISIS DAYS COVERED</h3>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '36px', fontWeight: '800', color: 'var(--primary)' }}>{runwayDays}</span>
            <span style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>Days</span>
          </div>
        </div>
        
        <div style={{ 
          padding: '8px', 
          borderRadius: '50%', 
          background: isCritical ? '#fee2e2' : '#dcfce7',
          color: isCritical ? '#dc2626' : '#16a34a'
        }}>
          {isCritical ? <AlertCircle size={24} /> : <TrendingUp size={24} />}
        </div>
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px', color: 'var(--text-secondary)' }}>
          <span>Current Runway</span>
          <span>Target: {targetDays} Days</span>
        </div>
        <div style={{ 
          height: '8px', 
          background: '#e2e8f0', 
          borderRadius: '4px', 
          overflow: 'hidden' 
        }}>
          <div style={{ 
            width: `${progress}%`, 
            height: '100%', 
            background: isCritical ? 'var(--danger)' : 'var(--primary)',
            borderRadius: '4px',
            transition: 'width 1s ease-in-out'
          }}></div>
        </div>
      </div>
      
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '12px' }}>
        You can survive for <strong>{runwayDays} days</strong> without income.
        {isCritical && <span style={{ color: 'var(--danger)', marginLeft: '4px' }}>Action required!</span>}
      </p>
    </div>
  );
}
