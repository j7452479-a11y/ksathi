import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Brain,
  RefreshCw,
  Sparkles,
  Database,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Lightbulb,
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAgent } from '../hooks/useAgent';

const DEMO_SCENARIOS = [
  {
    id: 'late-zomato',
    label: '11:15 PM Zomato ₹720',
    merchant: 'Zomato',
    amount: 720,
    category: 'Food & Dining',
    timeOfDay: '11:15 PM',
    contextNote: 'Late night after stressful work call.',
  },
  {
    id: 'payday-myntra',
    label: 'Payday Myntra Sale ₹3,499',
    merchant: 'Myntra',
    amount: 3499,
    category: 'Shopping',
    timeOfDay: '9:30 PM (Day 2 after salary)',
    contextNote: 'Weekend flash sale within 48 hours of salary credit.',
  },
  {
    id: 'chai-point',
    label: '4:30 PM Chai Point ₹260',
    merchant: 'Chai Point',
    amount: 260,
    category: 'Food & Dining',
    timeOfDay: '4:30 PM',
    contextNote: 'Afternoon snack break with colleagues.',
  },
];

export default function MemoryLab() {
  const { hindsightStatus, refreshHealth, memoryVersion, submitNudgeFeedback } = useAgent();

  const [scenario, setScenario] = useState(DEMO_SCENARIOS[0]);
  const [comparing, setComparing] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [feedbackSent, setFeedbackSent] = useState(null);

  const [memories, setMemories] = useState([]);
  const [memoryTotal, setMemoryTotal] = useState(0);
  const [loadingMemories, setLoadingMemories] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  const [retainText, setRetainText] = useState('');
  const [retainContext, setRetainContext] = useState('late-night-trigger');
  const [retainType, setRetainType] = useState('OBSERVATION');
  const [retaining, setRetaining] = useState(false);

  const [recallQuery, setRecallQuery] = useState('zomato late-night');
  const [recallResults, setRecallResults] = useState(null);
  const [recalling, setRecalling] = useState(false);

  const [reflection, setReflection] = useState(null);
  const [reflecting, setReflecting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const loadMemories = useCallback(async (query = '') => {
    setLoadingMemories(true);
    try {
      const res = await apiService.listMemories('user-123', { limit: 40, q: query });
      setMemories(res.items || []);
      setMemoryTotal(res.total ?? (res.items || []).length);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load memories');
    } finally {
      setLoadingMemories(false);
    }
  }, []);

  useEffect(() => {
    loadMemories(searchFilter);
  }, [loadMemories, memoryVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await apiService.seedMemories('user-123');
      toast.success(`Seeded ${res.seededCount} episodic memories into ${res.bankId}!`);
      await Promise.all([loadMemories(''), refreshHealth()]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Seeding failed');
    } finally {
      setSeeding(false);
    }
  };

  const handleCompare = async () => {
    setComparing(true);
    setFeedbackSent(null);
    try {
      const res = await apiService.compareMemory({
        userId: 'user-123',
        merchant: scenario.merchant,
        amount: Number(scenario.amount),
        category: scenario.category,
        timeOfDay: scenario.timeOfDay,
        contextNote: scenario.contextNote,
      });
      setComparison(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Comparison failed');
    } finally {
      setComparing(false);
    }
  };

  const handleFeedback = async (reaction) => {
    if (!comparison) return;
    const res = await submitNudgeFeedback(
      {
        message: comparison.withMemory.response,
        merchant: comparison.scenario.merchant,
        category: comparison.scenario.category,
        amount: comparison.scenario.amount,
      },
      reaction,
      `Before vs After scenario: ${comparison.scenario.timeOfDay}`
    );
    if (res) {
      setFeedbackSent(reaction);
      await loadMemories(searchFilter);
    }
  };

  const handleRetain = async (e) => {
    e.preventDefault();
    if (!retainText.trim()) return;
    setRetaining(true);
    try {
      await apiService.retainMemory({
        userId: 'user-123',
        content: retainText.trim(),
        context: retainContext,
        tags: [retainContext, retainType.toLowerCase()],
      });
      setRetainText('');
      toast.success('Retained to Hindsight Cloud!');
      await Promise.all([loadMemories(searchFilter), refreshHealth()]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to retain memory');
    } finally {
      setRetaining(false);
    }
  };

  const handleRecall = async (e) => {
    e.preventDefault();
    if (!recallQuery.trim()) return;
    setRecalling(true);
    try {
      const res = await apiService.recallMemories({
        userId: 'user-123',
        query: recallQuery.trim(),
        limit: 6,
      });
      setRecallResults(res.results || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Recall failed');
    } finally {
      setRecalling(false);
    }
  };

  const handleReflect = async () => {
    setReflecting(true);
    try {
      const res = await apiService.reflectOnMemories({
        userId: 'user-123',
        query:
          "Synthesize Aditi Sharma's spending triggers, merchant habits, nudge reactions (followed vs ignored), and what coaching style works best over time.",
      });
      setReflection(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Reflect failed');
    } finally {
      setReflecting(false);
    }
  };

  const filteredLocal = searchFilter.trim()
    ? memories.filter(
        (m) =>
          m.text?.toLowerCase().includes(searchFilter.toLowerCase()) ||
          m.tags?.some((t) => t.toLowerCase().includes(searchFilter.toLowerCase()))
      )
    : memories;

  return (
    <div className="flex flex-col gap-5 pb-20">
      {/* Dark Navy Status Card */}
      <section className="rounded-2xl bg-[#0b1220] text-white p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs mb-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                hindsightStatus?.connected
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                  : 'bg-amber-500/15 text-amber-200 border-amber-400/30'
              }`}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '9999px',
                  backgroundColor: hindsightStatus?.connected ? '#34d399' : '#fbbf24',
                }}
              />
              {hindsightStatus?.connected ? 'CONNECTED' : 'DISCONNECTED'}
            </span>
            <span className="text-slate-300">
              Bank: <code className="text-white">{hindsightStatus?.bankId || 'kuber-saathi-user-123'}</code> ·{' '}
              <strong className="text-emerald-300">{memoryTotal} memories</strong>
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Hindsight Memory Lab</h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Model: {hindsightStatus?.llm?.primaryModel || 'openai/gpt-oss-120b'} · Semantic + Temporal + Feedback Weighting
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-xs border-0 flex items-center gap-1.5"
          >
            <Database size={14} />
            {seeding ? 'Seeding...' : 'Seed 4-Week History'}
          </button>
          <button
            onClick={() => {
              loadMemories(searchFilter);
              refreshHealth();
            }}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 font-semibold text-xs flex items-center gap-1.5"
          >
            <RefreshCw size={14} className={loadingMemories ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </section>

      {/* Before vs After Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">Before vs. After Demo</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare generic stateless coaching against Hindsight memory-powered coaching.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_SCENARIOS.map((item) => (
              <button
                key={item.id}
                onClick={() => setScenario(item)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                  scenario.id === item.id
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Merchant</label>
            <input
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-emerald-500"
              value={scenario.merchant}
              onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', merchant: e.target.value }))}
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Amount (₹)</label>
            <input
              type="number"
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-emerald-500"
              value={scenario.amount}
              onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', amount: Number(e.target.value) || 0 }))}
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Category</label>
            <select
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-emerald-500"
              value={scenario.category}
              onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', category: e.target.value }))}
            >
              <option>Food &amp; Dining</option>
              <option>Shopping</option>
              <option>Entertainment</option>
              <option>Groceries</option>
              <option>Health</option>
              <option>Transport</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Time</label>
            <input
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-emerald-500"
              value={scenario.timeOfDay}
              onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', timeOfDay: e.target.value }))}
            />
          </div>
          <div className="md:col-span-3">
            <button
              onClick={handleCompare}
              disabled={comparing}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0b1220] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold border-0 flex items-center justify-center gap-1.5"
            >
              <Sparkles size={13} className="text-emerald-300" />
              {comparing ? 'Comparing...' : 'Run Before vs. After'}
            </button>
          </div>
        </div>

        {comparison && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Without Hindsight Memory
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                    0 memories used
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{comparison.withoutMemory.response}</p>
              </div>
              <p className="text-[11px] text-slate-400 mt-3">
                Stateless baseline — forgets goals, tone preference, and ignored nudges.
              </p>
            </div>

            <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50/40 p-4 flex flex-col gap-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    With Hindsight Memory
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
                    {comparison.withMemory.memoriesUsed} memories recalled
                  </span>
                </div>
                <p className="text-sm text-slate-900 font-medium leading-relaxed">
                  {comparison.withMemory.response}
                </p>
              </div>

              {comparison.withMemory.reflectionSummary && (
                <div className="p-3 rounded-lg bg-white border border-emerald-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1 flex items-center gap-1">
                    <Lightbulb size={11} /> Hindsight Reflect Synthesis
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {comparison.withMemory.reflectionSummary}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleFeedback('Followed')}
                  className={`text-[11px] font-semibold px-3 py-1 rounded-lg border flex items-center gap-1 ${
                    feedbackSent === 'Followed'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-emerald-700 border-emerald-300'
                  }`}
                >
                  <CheckCircle2 size={12} /> Followed
                </button>
                <button
                  onClick={() => handleFeedback('Delayed')}
                  className={`text-[11px] font-semibold px-3 py-1 rounded-lg border flex items-center gap-1 ${
                    feedbackSent === 'Delayed'
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-white text-amber-700 border-amber-300'
                  }`}
                >
                  <Clock size={12} /> Delayed
                </button>
                <button
                  onClick={() => handleFeedback('Ignored')}
                  className={`text-[11px] font-semibold px-3 py-1 rounded-lg border flex items-center gap-1 ${
                    feedbackSent === 'Ignored'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-rose-700 border-rose-300'
                  }`}
                >
                  <XCircle size={12} /> Ignored
                </button>
              </div>

              {comparison.withMemory.recalledMemories?.length > 0 && (
                <details className="text-xs text-slate-600">
                  <summary className="cursor-pointer font-semibold text-emerald-800">
                    Inspect {comparison.withMemory.recalledMemories.length} recalled memories
                  </summary>
                  <ul className="mt-1.5 space-y-1 pl-4 list-disc">
                    {comparison.withMemory.recalledMemories.map((m) => (
                      <li key={m.id}>{m.text}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 3-Column Retain / Recall / Reflect Cards (Stitch numbered layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={handleRetain} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-3">
          <h4 className="text-sm font-bold text-slate-900">1. Retain Memory</h4>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={retainContext}
              onChange={(e) => setRetainContext(e.target.value)}
              className="border border-slate-200 rounded-xl px-2.5 py-2 text-xs bg-white"
            >
              <option value="late-night-trigger">late-night-trigger</option>
              <option value="user-preference">user-preference</option>
              <option value="merchant-alias">merchant-alias</option>
              <option value="goal">goal</option>
            </select>
            <select
              value={retainType}
              onChange={(e) => setRetainType(e.target.value)}
              className="border border-slate-200 rounded-xl px-2.5 py-2 text-xs bg-white"
            >
              <option value="OBSERVATION">OBSERVATION</option>
              <option value="WORLD">WORLD</option>
            </select>
          </div>
          <textarea
            rows={3}
            value={retainText}
            onChange={(e) => setRetainText(e.target.value)}
            placeholder='e.g. "Avoid Swiggy desserts after 10 PM on weekdays"'
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs resize-none outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={retaining}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-semibold border-0 mt-auto"
          >
            {retaining ? 'Retaining...' : 'Retain to Hindsight'}
          </button>
        </form>

        <form onSubmit={handleRecall} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-3">
          <h4 className="text-sm font-bold text-slate-900">2. Recall (Semantic + Temporal)</h4>
          <div className="flex gap-2">
            <input
              value={recallQuery}
              onChange={(e) => setRecallQuery(e.target.value)}
              placeholder="zomato late-night"
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={recalling}
              className="px-3.5 py-2 rounded-xl bg-[#0b1220] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold border-0 flex items-center gap-1"
            >
              <Search size={12} /> {recalling ? '...' : 'Recall'}
            </button>
          </div>
          <div className="flex-1 max-h-40 overflow-y-auto space-y-2">
            {!recallResults ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Run Recall to see ranked Hindsight matches.
              </p>
            ) : recallResults.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No matches found.</p>
            ) : (
              recallResults.map((r) => (
                <div key={r.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700">
                  {r.text}
                </div>
              ))
            )}
          </div>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-3">
          <h4 className="text-sm font-bold text-slate-900">3. Reflect Synthesis</h4>
          <p className="text-xs text-slate-500">
            Synthesizes behavioral patterns across your recalled memories.
          </p>
          <div className="flex-1 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-600 max-h-32 overflow-y-auto leading-relaxed">
            {reflection ? reflection.text : 'Click Reflect to generate a behavioral synthesis.'}
          </div>
          <button
            onClick={handleReflect}
            disabled={reflecting}
            className="w-full py-2.5 rounded-xl bg-[#0b1220] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold border-0 flex items-center justify-center gap-1.5 mt-auto"
          >
            <Brain size={13} className="text-emerald-300" />
            {reflecting ? 'Synthesizing...' : 'Reflect on Habits'}
          </button>
        </div>
      </div>

      {/* Memory Bank Inspector */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">
              Memory Bank Inspector ({memoryTotal})
            </h3>
            <p className="text-xs text-slate-500">
              All WORLD facts and OBSERVATION memories in {hindsightStatus?.bankId || 'kuber-saathi-user-123'}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter by text or #tag..."
              className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs bg-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {loadingMemories ? (
          <p className="text-sm text-slate-500 py-6 text-center">Loading memories from Hindsight Cloud...</p>
        ) : filteredLocal.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No matching memories. Click <strong>Seed 4-Week History</strong> to populate the bank.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {filteredLocal.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-200 transition-colors">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      String(m.type).toLowerCase() === 'observation'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {m.type || 'WORLD'}
                  </span>
                  {m.date && (
                    <span className="text-[11px] text-slate-400">
                      {new Date(m.date).toISOString().slice(0, 10)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{m.text}</p>
                {Array.isArray(m.tags) && m.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {m.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
