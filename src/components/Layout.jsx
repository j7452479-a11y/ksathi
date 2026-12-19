import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  Brain,
  Target,
  Users,
  BarChart2,
  Settings,
  TrendingUp,
} from 'lucide-react';
import AIChatOverlay from './AIChatOverlay';
import { useAgent } from '../hooks/useAgent';
import { useUser } from '../hooks/useUser';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/memory': 'Memory Lab',
  '/goals': 'Goals',
  '/analysis': 'Analysis',
  '/investments': 'Investments',
  '/family': 'Family',
  '/settings': 'Settings',
};

export default function Layout() {
  const location = useLocation();
  const { hindsightStatus } = useAgent();
  const { state } = useUser();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Kuber-Saathi';
  const firstName = state.user?.name?.split(' ')[0] || 'Aditi';
  const initials = (state.user?.name || 'Aditi Sharma')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const memCount = hindsightStatus?.memoryCount ?? 0;

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Sidebar */}
      <aside className="w-[248px] bg-white border-r border-slate-200/90 flex flex-col shrink-0 sticky top-0 h-screen">
        {/* Brand */}
        <div className="px-5 h-16 flex items-center gap-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
            KS
          </div>
          <div>
            <div className="text-[15px] font-bold text-slate-900 leading-tight">Kuber-Saathi</div>
            <div className="text-[11px] font-semibold text-emerald-600 leading-tight">Hindsight AI Coach</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
          <NavItem icon={<LayoutGrid size={17} />} label="Dashboard" to="/" end />
          <NavItem icon={<Brain size={17} />} label="Memory Lab" to="/memory" badge="LIVE" />
          <NavItem icon={<Target size={17} />} label="Goals" to="/goals" />
          <NavItem icon={<BarChart2 size={17} />} label="Analysis" to="/analysis" />
          <NavItem icon={<TrendingUp size={17} />} label="Investments" to="/investments" />
          <NavItem icon={<Users size={17} />} label="Family" to="/family" />
          <NavItem icon={<Settings size={17} />} label="Settings" to="/settings" />
        </nav>

        {/* Bottom Hindsight Cloud status pill */}
        <div className="p-3.5 border-t border-slate-100">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    display: 'inline-block',
                    backgroundColor: hindsightStatus?.connected ? '#10b981' : '#f59e0b',
                    flexShrink: 0,
                  }}
                />
                <span className="text-xs font-semibold text-slate-800 truncate">
                  {hindsightStatus?.connected ? 'Hindsight Cloud' : 'Memory Offline'}
                </span>
              </div>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 shrink-0">
                {memCount}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 truncate">
              {hindsightStatus?.connected
                ? `${memCount} memories synced`
                : hindsightStatus?.error || 'Start backend on :3001'}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200/90 px-7 flex items-center justify-between sticky top-0 z-30">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{pageTitle}</h1>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full bg-slate-50 text-slate-700 border border-slate-200">
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '9999px',
                  display: 'inline-block',
                  backgroundColor: hindsightStatus?.connected ? '#10b981' : '#f59e0b',
                }}
              />
              Bank: <strong className="font-mono text-[11px]">{hindsightStatus?.bankId || 'kuber-saathi-user-123'}</strong>
            </span>
            <div className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border border-slate-200 bg-white">
              <div className="w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                {initials}
              </div>
              <span className="text-xs font-semibold text-slate-800">{firstName}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-7 max-w-[1380px] w-full mx-auto">
          <Outlet />
        </main>
        <AIChatOverlay />
      </div>
    </div>
  );
}

function NavItem({ icon, label, to, end, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13.5px] transition-colors ${
          isActive
            ? 'bg-emerald-50 text-emerald-700 font-semibold'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
        }`
      }
    >
      <span className="flex items-center gap-2.5">
        {icon}
        <span>{label}</span>
      </span>
      {badge && (
        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white tracking-wide">
          {badge}
        </span>
      )}
    </NavLink>
  );
}
