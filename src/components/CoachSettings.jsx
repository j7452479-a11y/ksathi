import { Settings, Zap, Moon, Languages, Save } from 'lucide-react';

export default function CoachSettings() {
  return (
    <div className="card" style={{ background: '#fff', border: '1px solid #e0e0e0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #eee' }}>
        <div style={{ padding: '8px', background: 'var(--primary)', borderRadius: '8px', color: 'white' }}>
          <Settings size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: '16px' }}>Coach Settings</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Personalize your AI agent</p>
        </div>
      </div>
      
      {/* Tone of Voice */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', display: 'block' }}>Tone of Voice</label>
        <input type="range" min="1" max="3" defaultValue="2" style={{ width: '100%', marginBottom: '8px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '600' }}>
           <span>EMPATHETIC</span>
           <span>BALANCED</span>
           <span>STRICT</span>
        </div>
      </div>
      
      {/* Nudge Frequency */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px', display: 'block' }}>Nudge Frequency</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
           <label style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px', border: '1px solid #e0e0e0', borderRadius: '8px', cursor: 'pointer' }}>
              <input type="radio" name="nudge" defaultChecked />
              <Zap size={16} />
              <div>
                 <div style={{ fontSize: '13px', fontWeight: '500' }}>Real-time</div>
                 <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Immediate alerts on spending</div>
              </div>
           </label>
           
           <label style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px', border: '1px solid #e0e0e0', borderRadius: '8px', cursor: 'pointer' }}>
              <input type="radio" name="nudge" />
              <Moon size={16} />
              <div>
                 <div style={{ fontSize: '13px', fontWeight: '500' }}>Daily Digest</div>
                 <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>End of day summary</div>
              </div>
           </label>
        </div>
      </div>
      
      {/* Language */}
      <div style={{ marginBottom: '24px' }}>
         <label style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Languages size={16} /> Language
         </label>
         <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}>
            <option>English (Default)</option>
            <option>Hindi</option>
            <option>Marathi</option>
         </select>
      </div>
      
      <button className="btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' }}>
         <Save size={16} /> Save Preferences
      </button>
    </div>
  );
}
