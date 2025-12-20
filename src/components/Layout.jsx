import { Outlet, NavLink } from 'react-router-dom';
import { Home, Target, Users, BarChart2, Settings, TrendingUp } from 'lucide-react';
import AIChatOverlay from './AIChatOverlay';

export default function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ 
        width: 'var(--sidebar-width)', 
        background: 'var(--bg-sidebar)', 
        borderRight: '1px solid #e0e0e0',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px' }}></div>
          <h1 style={{ fontSize: '20px', fontWeight: 'bold' }}>Kuber-Saathi</h1>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NavItem icon={<Home size={20} />} label="Dashboard" to="/" end />
          <NavItem icon={<Target size={20} />} label="Goals" to="/goals" />
          <NavItem icon={<Users size={20} />} label="Family" to="/family" />
          <NavItem icon={<BarChart2 size={20} />} label="Analysis" to="/analysis" />
          <NavItem icon={<TrendingUp size={20} />} label="Investments" to="/investments" />
          <div style={{ flex: 1 }}></div>
          <NavItem icon={<Settings size={20} />} label="Settings" to="/settings" />
        </nav>
      </aside>
      
      <main style={{ flex: 1, padding: '32px', background: 'var(--bg-app)' }}>
        <header style={{ 
          height: 'var(--header-height)', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h2 style={{ fontSize: '24px' }}>Dashboard</h2>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            {/* User Profile Placeholder */}
            <div style={{ width: '40px', height: '40px', background: '#ddd', borderRadius: '50%' }}></div>
          </div>
        </header>
        <Outlet />
        <AIChatOverlay />
      </main>
    </div>
  );
}

function NavItem({ icon, label, to, end }) {
  return (
    <NavLink 
      to={to} 
      end={end}
      style={({ isActive }) => ({
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        padding: '12px 16px', 
        borderRadius: 'var(--radius-md)',
        background: isActive ? 'var(--primary)' : 'transparent',
        color: isActive ? 'white' : 'var(--text-secondary)',
        cursor: 'pointer',
        textDecoration: 'none'
      })}
    >
      {icon}
      <span style={{ fontWeight: 500 }}>{label}</span>
    </NavLink>
  );
}
