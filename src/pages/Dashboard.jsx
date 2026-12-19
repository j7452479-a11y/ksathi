import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Plus, ArrowRight, Wallet, TrendingUp, BrainCircuit, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useUser } from '../hooks/useUser';
import { useAgent } from '../hooks/useAgent';
import AgentStatusWidget from '../components/AgentStatusWidget';
import SafetyDial from '../components/SafetyDial';
import SpendingMixChart from '../components/SpendingMixChart';
import RecentTransactions from '../components/RecentTransactions';
import VoiceInputButton from '../components/VoiceInputButton';
import LogSpendModal from '../components/LogSpendModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const { state, addTransaction } = useUser();
  const { processText, growthSuggestion, latestNudge, submitNudgeFeedback, hindsightStatus, setChatOpen } = useAgent();
  const { data, loading } = state;
  const [isLogSpendOpen, setIsLogSpendOpen] = useState(false);
  const [voiceData, setVoiceData] = useState({});

  if (loading || !data) {
    return <div className="p-8 text-center text-text-secondary">Loading Dashboard...</div>;
  }

  const ddsb = Math.max(
    0,
    Math.floor((Number(data.liquidSavings || 0) - Number(data.shortTermDebt || 0)) / Math.max(1, Number(data.avgDailyEssential || 1)))
  );

  const primaryGoal = data.goals?.[0];
  const goalPct = primaryGoal ? Math.min(100, Math.round((primaryGoal.current / Math.max(1, primaryGoal.target)) * 100)) : 0;

  const handleVoiceInput = async (text) => {
    const parsed = await processText(text);
    if (parsed) {
      setVoiceData(parsed);
      setIsLogSpendOpen(true);
    }
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col gap-6 pb-20 font-display text-text-main relative">
      <AgentStatusWidget />

      {/* Hero Insight & Hindsight CTA */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-7 text-white shadow-lg shadow-blue-500/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-16 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/20 rounded-full translate-y-24 -translate-x-12 blur-2xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
          <div className="flex gap-4 items-start max-w-2xl">
            <div className="bg-white/20 backdrop-blur-md p-3 rounded-xl border border-white/15 hidden sm:block">
              <Sparkles className="text-yellow-300" size={24} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="text-base font-bold text-blue-50">Kuber-Saathi Insight</h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-emerald-200 border border-white/15">
                  <BrainCircuit size={11} />
                  {hindsightStatus?.connected ? `${hindsightStatus.memoryCount ?? 0} Hindsight memories` : 'Memory sync ready'}
                </span>
              </div>
              <p className="text-base sm:text-lg font-medium leading-relaxed text-white">
                {latestNudge?.message ||
                  (primaryGoal
                    ? `${primaryGoal.name} is ${goalPct}% funded (₹${primaryGoal.current.toLocaleString('en-IN')} / ₹${primaryGoal.target.toLocaleString('en-IN')}). Your DDSB safety buffer covers ${ddsb} days.`
                    : `Your safety buffer currently covers ${ddsb} days of essential expenses.`)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
            <button
              onClick={() => navigate('/memory')}
              className="flex-1 md:flex-none bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <BrainCircuit size={15} /> Before vs. After Demo
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="flex-1 md:flex-none bg-white text-blue-700 hover:bg-blue-50 px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all"
            >
              Ask Coach
            </button>
            <button
              onClick={() => {
                setVoiceData({});
                setIsLogSpendOpen(true);
              }}
              className="flex-1 md:flex-none bg-blue-800/50 hover:bg-blue-800/70 text-white border border-white/20 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              <Plus size={16} /> Log Spend
            </button>
          </div>
        </div>
      </div>

      {/* Latest Memory-Backed Nudge Feedback Card */}
      {latestNudge && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                CoachGuardian Nudge
              </span>
              {latestNudge.usedMemory && (
                <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                  {latestNudge.recalledMemories?.length || 0} Hindsight memories recalled
                </span>
              )}
            </div>
            <p className="text-sm text-slate-800">{latestNudge.message}</p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => submitNudgeFeedback(latestNudge, 'Followed')}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-600 text-white flex items-center gap-1"
            >
              <CheckCircle2 size={13} /> Followed
            </button>
            <button
              onClick={() => submitNudgeFeedback(latestNudge, 'Delayed')}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500 text-white flex items-center gap-1"
            >
              <Clock size={13} /> Delayed
            </button>
            <button
              onClick={() => submitNudgeFeedback(latestNudge, 'Ignored')}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-600 text-white flex items-center gap-1"
            >
              <XCircle size={13} /> Ignored
            </button>
          </div>
        </div>
      )}

      {growthSuggestion && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 p-2 rounded-full text-emerald-700">
              <TrendingUp size={22} />
            </div>
            <div>
              <h4 className="font-bold text-emerald-900 text-sm">Growth Opportunity</h4>
              <p className="text-xs text-emerald-800">{growthSuggestion.message}</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/investments')}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm hover:bg-emerald-700 shrink-0"
          >
            View ₹{growthSuggestion.amount} Option
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center">
            <SafetyDial ddsb={ddsb} />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp size={18} className="text-blue-600" /> Active Goals
              </h3>
              <button
                onClick={() => navigate('/goals')}
                className="text-blue-600 hover:underline text-xs font-bold bg-transparent"
              >
                + Manage Goals
              </button>
            </div>

            <div className="space-y-4">
              {data.goals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
                return (
                  <div key={goal.id}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-semibold text-slate-900">{goal.name}</span>
                      <span className="text-slate-600 font-medium">
                        ₹{goal.current.toLocaleString('en-IN')}{' '}
                        <span className="text-xs text-slate-400">/ ₹{goal.target.toLocaleString('en-IN')}</span>
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: goal.color || '#3b82f6' }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-3">
              <h3 className="text-base font-bold text-slate-900">Spending Mix</h3>
              <p className="text-xs text-slate-500">Needs, Wants & Investments (₹)</p>
            </div>
            <SpendingMixChart data={data.spendingMix} />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Wallet size={17} className="text-emerald-600" /> Recent
              </h3>
              <button
                onClick={() => navigate('/analysis')}
                className="p-1 hover:bg-slate-100 rounded-full bg-transparent"
                aria-label="Open spending analysis"
              >
                <ArrowRight size={17} className="text-slate-500" />
              </button>
            </div>
            <RecentTransactions transactions={data.recentTransactions} onViewAll={() => navigate('/analysis')} />
          </div>
        </div>
      </div>

      {/* Shifted left (right-24) so it never overlaps AIChatOverlay at right-6 */}
      <div className="fixed bottom-6 right-24 z-50" title="Voice spend logging (Hinglish)">
        <VoiceInputButton onSpeechResult={handleVoiceInput} />
      </div>

      {isLogSpendOpen && (
        <LogSpendModal
          onClose={() => setIsLogSpendOpen(false)}
          onAdd={addTransaction}
          initialData={voiceData}
        />
      )}
    </div>
  );
}
