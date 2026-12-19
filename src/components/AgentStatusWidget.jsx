import { useAgent } from '../hooks/useAgent';
import { Bot, Shield, TrendingUp, BrainCircuit } from 'lucide-react';

export default function AgentStatusWidget() {
  const { activeAgent } = useAgent();

  if (!activeAgent) return null;

  const agents = {
    DataScribe: { icon: Bot, color: 'text-blue-400', label: 'DataScribe + Hindsight extracting...' },
    RiskArchitect: { icon: BrainCircuit, color: 'text-purple-400', label: 'RiskArchitect analyzing DDSB...' },
    CoachGuardian: { icon: Shield, color: 'text-amber-400', label: 'CoachGuardian recalling memories...' },
    WealthGrowth: { icon: TrendingUp, color: 'text-emerald-400', label: 'WealthGrowth checking preferences...' },
  };

  const current = agents[activeAgent];
  if (!current) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-4">
      <div className="bg-slate-900/95 backdrop-blur border border-slate-700 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3">
        <div className={`p-2 rounded-full bg-slate-800 ${current.color} animate-pulse`}>
          <current.icon size={20} />
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Agent Active</p>
          <p className="text-sm font-medium">{current.label}</p>
        </div>
      </div>
    </div>
  );
}
