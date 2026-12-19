import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, Target, Users, BarChart2, Settings, TrendingUp, BrainCircuit } from 'lucide-react';
import AIChatOverlay from './AIChatOverlay';
import { useAgent } from '../hooks/useAgent';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/memory': 'Hindsight Memory Lab',
  '/goals': 'Financial Goals',
  '/family': 'Family Tracking',
  '/analysis': 'Spending Analysis',
  '/investments': 'Investments',
  '/settings': 'Settings',
};

export default function Layout() {
  const location = useLocation();
  const { hindsightStatus } = useAgent();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Kuber-Saathi';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside
        style={{
          width: 'var(--sidebar-width)',
          background: 'var(--bg-sidebar)',
          borderRight: '1px solid #e2e8f0',
          padding: '24px 18px',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
        }}
      >
        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px' }}>
          <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
            K
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', lineHeight: 1.1 }}>Kuber-Saathi</h1>
            <p className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">Hindsight Agent</p>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
          <NavItem icon={<Home size={18} />} label="Dashboard" to="/" end />
          <NavItem icon={<BrainCircuit size={18} />} label="Memory Lab" to="/memory" badge="LIVE" />
          <NavItem icon={<Target size={18} />} label="Goals" to="/goals" />
          <NavItem icon={<BarChart2 size={18} />} label="Analysis" to="/analysis" />
          <NavItem icon={<TrendingUp size={18} />} label="Investments" to="/investments" />
          <NavItem icon={<Users size={18} />} label="Family" to="/family" />
          <div style={{ flex: 1 }}></div>
          <NavItem icon={<Settings size={18} />} label="Settings" to="/settings" />
        </nav>

        <div className="mt-6 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2">
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '9999px',
                display: 'inline-block',
                backgroundColor: hindsightStatus?.connected ? '#10b981' : '#f59e0b',
              }}
            ></span>
            <span className="text-xs font-semibold text-slate-700">
              {hindsightStatus?.connected ? 'Hindsight Cloud' : 'Memory Offline'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">
            {hindsightStatus?.connected
              ? `${hindsightStatus.memoryCount ?? 0} memories synced`
              : hindsightStatus?.error || 'Start backend on :3001'}
          </p>
        </div>
      </aside>

      <main style={{ flex: 1, padding: '24px 28px', background: 'var(--bg-app)', minWidth: 0 }}>
        <header
          style={{
            height: '56px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#0f172a' }}>{pageTitle}</h2>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              <BrainCircuit size={14} />
              Bank: {hindsightStatus?.bankId || 'kuber-saathi-user-123'}
            </span>
            <div className="w-9 h-9 bg-blue-100 text-blue-700 font-bold text-sm rounded-full flex items-center justify-center border border-blue-200">
              AS
            </div>
          </div>
        </header>
        <Outlet />
        <AIChatOverlay />
      </main>
    </div>
  );
}

function NavItem({ icon, label, to, end, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        padding: '10px 14px',
        borderRadius: '10px',
        background: isActive ? '#2563eb' : 'transparent',
        color: isActive ? 'white' : '#475569',
        cursor: 'pointer',
        textDecoration: 'none',
        fontSize: '14px',
      })}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {icon}
        <span style={{ fontWeight: 500 }}>{label}</span>
      </span>
      {badge && (
        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
          {badge}
        </span>
      )}
    </NavLink>
  );
}
