import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Plus,
  MessageSquare,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  Brain,
} from 'lucide-react';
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
  const {
    processText,
    growthSuggestion,
    latestNudge,
    submitNudgeFeedback,
    hindsightStatus,
    setChatOpen,
  } = useAgent();
  const { data, loading } = state;
  const [isLogSpendOpen, setIsLogSpendOpen] = useState(false);
  const [voiceData, setVoiceData] = useState({});

  if (loading || !data) {
    return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;
  }

  const firstName = (data.name || state.user?.name || 'Aditi').split(' ')[0];
  const ddsb = Math.max(
    0,
    Math.floor(
      (Number(data.liquidSavings || 0) - Number(data.shortTermDebt || 0)) /
        Math.max(1, Number(data.avgDailyEssential || 1))
    )
  );
  const memCount = hindsightStatus?.memoryCount ?? 0;
  const nudgeWeight = Number(data.nudgeWeight ?? 0.55).toFixed(2);
  const primaryGoal = data.goals?.[0] || { name: 'Emergency Fund', target: 50000, current: 22000 };
  const lastTx = data.recentTransactions?.[0];
  const impactPct = lastTx ? ((Number(lastTx.amount || 0) / Math.max(1, primaryGoal.target)) * 100).toFixed(2) : '0.00';

  const heroSubtext =
    latestNudge?.message ||
    (lastTx
      ? `${firstName}, latest logged spend was ₹${Number(lastTx.amount).toLocaleString('en-IN')} at ${lastTx.merchant} (${impactPct}% of ${primaryGoal.name}) — Hindsight is watching your triggers.`
      : `${primaryGoal.name} is at ₹${primaryGoal.current.toLocaleString('en-IN')} / ₹${primaryGoal.target.toLocaleString('en-IN')}.`);

  const handleVoiceInput = async (text) => {
    const parsed = await processText(text);
    if (parsed) {
      setVoiceData(parsed);
      setIsLogSpendOpen(true);
    }
  };

  const feedbackTarget = latestNudge || {
    message: heroSubtext,
    merchant: lastTx?.merchant || 'Zomato',
    category: lastTx?.category || 'Food & Dining',
    amount: lastTx?.amount || 680,
  };

  return (
    <div className="flex flex-col gap-5 pb-20">
      <AgentStatusWidget />

      {/* Dark Navy + Emerald Hero Banner (Stitch signature card) */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0b1220] via-[#0f172a] to-[#0a2320] text-white p-6 lg:p-7 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 mb-3">
              <Brain size={12} />
              {memCount} Hindsight Memories Active · Nudge Weight {nudgeWeight}
            </span>
            <h2 className="text-2xl lg:text-[26px] font-bold tracking-tight leading-snug">
              Namaste {firstName}, your safety cushion is at {ddsb} days.
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">{heroSubtext}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => navigate('/memory')}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles size={14} className="text-emerald-300" />
              Before vs. After Demo
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-900 border-0 flex items-center gap-1.5 transition-colors"
            >
              <MessageSquare size={14} />
              Ask Coach
            </button>
            <button
              onClick={() => {
                setVoiceData({});
                setIsLogSpendOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-0 flex items-center gap-1.5 transition-colors"
            >
              <Plus size={15} />
              Log Spend
            </button>
          </div>
        </div>
      </section>

      {/* Row 2: CoachGuardian Feedback + WealthGrowth Agent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5 mb-2">
              <Sparkles size={12} />
              CoachGuardian Nudge Feedback
            </div>
            <p className="text-sm font-medium text-slate-800 leading-relaxed">{feedbackTarget.message}</p>
            <p className="text-xs text-slate-500 mt-2">
              Impact:{' '}
              <strong className="text-slate-700">
                {((Number(feedbackTarget.amount || 0) / Math.max(1, primaryGoal.target)) * 100).toFixed(2)}%
              </strong>{' '}
              of ₹{primaryGoal.target.toLocaleString('en-IN')} {primaryGoal.name}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => submitNudgeFeedback(feedbackTarget, 'Followed')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white border-0 flex items-center gap-1.5"
              >
                <CheckCircle2 size={13} /> Followed
              </button>
              <button
                onClick={() => submitNudgeFeedback(feedbackTarget, 'Delayed')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1.5"
              >
                <Clock size={13} /> Delayed
              </button>
              <button
                onClick={() => submitNudgeFeedback(feedbackTarget, 'Ignored')}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1.5"
              >
                <XCircle size={13} /> Ignored
              </button>
            </div>
            <span className="text-[11px] text-slate-400">
              Updates nudge weight &amp; adds a Hindsight memory
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                WealthGrowth Agent
              </span>
              <TrendingUp size={15} className="text-emerald-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {ddsb >= 15 ? 'Liquid Fund Micro-Topup Ready' : 'Digital Gold Round-up Ready'}
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              {growthSuggestion?.message ||
                `With ${ddsb} Crisis Days Covered, you can park a ₹200 Liquid Fund top-up to keep your ${primaryGoal.name} growing steadily.`}
            </p>
          </div>
          <button
            onClick={() => navigate('/investments')}
            className="w-fit text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-transparent border-0 flex items-center gap-1 p-0"
          >
            Explore Investments <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* Row 3: 3-Column KPI Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <SafetyDial
            ddsb={ddsb}
            liquidSavings={Number(data.liquidSavings || 0)}
            shortTermDebt={Number(data.shortTermDebt || 0)}
            avgDailyEssential={Number(data.avgDailyEssential || 1000)}
            targetDays={Number(data.targetDays || 180)}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[15px] font-bold text-slate-900">Active Goals</h3>
            <button
              onClick={() => navigate('/goals')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-transparent border-0"
            >
              + Manage Goals
            </button>
          </div>
          <div className="flex flex-col gap-5 flex-1 justify-center">
            {data.goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-900">{goal.name}</span>
                    <span className="text-slate-500 font-medium">
                      ₹{goal.current.toLocaleString('en-IN')} / ₹{goal.target.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: goal.color || '#10b981' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <SpendingMixChart data={data.spendingMix} />
        </div>
      </div>

      {/* Row 4: Full-Width Recent Transactions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <RecentTransactions
          transactions={data.recentTransactions}
          onAddClick={() => {
            setVoiceData({});
            setIsLogSpendOpen(true);
          }}
        />
      </div>

      {/* Voice Mic shifted cleanly left of the emerald Chat button */}
      <div className="fixed bottom-7 right-24 z-50">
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
