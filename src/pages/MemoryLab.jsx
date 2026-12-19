import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  BrainCircuit,
  RefreshCw,
  Sparkles,
  Database,
  Search,
  PlusCircle,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRightLeft,
  Lightbulb,
} from 'lucide-react';
import { apiService } from '../services/apiService';
import { useAgent } from '../hooks/useAgent';

const DEMO_SCENARIOS = [
  {
    id: 'late-zomato',
    label: '11:15 PM Zomato (₹720)',
    merchant: 'Zomato',
    amount: 720,
    category: 'Food & Dining',
    timeOfDay: '11:15 PM (late night after stressful work call)',
    contextNote: 'Third late-night delivery trigger this week.',
  },
  {
    id: 'payday-myntra',
    label: 'Payday Myntra Sale (₹3,499)',
    merchant: 'Myntra',
    amount: 3499,
    category: 'Shopping',
    timeOfDay: '9:30 PM on the 2nd of the month (day after salary)',
    contextNote: 'Weekend flash sale within 48 hours of salary credit.',
  },
  {
    id: 'chai-point',
    label: '4:30 PM Chai Point (₹260)',
    merchant: 'Chai Point',
    amount: 260,
    category: 'Food & Dining',
    timeOfDay: '4:30 PM on a weekday',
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
  const [retainContext, setRetainContext] = useState('user-preference');
  const [retaining, setRetaining] = useState(false);

  const [recallQuery, setRecallQuery] = useState('late night food delivery tone preference');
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
      `Demo comparison scenario: ${comparison.scenario.timeOfDay}`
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
        tags: [retainContext, 'manual-ui'],
      });
      setRetainText('');
      toast.success('New memory retained in Hindsight Cloud!');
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
          'Synthesize Aditi Sharma\'s spending triggers, merchant habits, nudge reactions (followed vs ignored), and what coaching style works best over time.',
      });
      setReflection(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Reflect failed');
    } finally {
      setReflecting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6 pb-20">
      {/* Status Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-6 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-white/10 border border-white/15 shrink-0">
            <BrainCircuit className="text-emerald-300" size={26} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold">Hindsight Cloud Memory Lab</h2>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  hindsightStatus?.connected
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                }`}
              >
                {hindsightStatus?.connected ? 'CONNECTED' : 'DISCONNECTED'}
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-1">
              Bank <code className="text-indigo-200">{hindsightStatus?.bankId || 'kuber-saathi-user-123'}</code> •{' '}
              <strong className="text-white">{memoryTotal}</strong> stored memories • LLM:{' '}
              <code className="text-emerald-200">{hindsightStatus?.llm?.primaryModel || 'openai/gpt-oss-120b'}</code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-slate-950 font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
          >
            <Database size={14} />
            {seeding ? 'Seeding...' : 'Seed 4-Week History'}
          </button>
          <button
            onClick={() => {
              loadMemories(searchFilter);
              refreshHealth();
            }}
            className="bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-4 py-2.5 rounded-xl border border-white/15 flex items-center gap-2 transition-colors"
          >
            <RefreshCw size={14} className={loadingMemories ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* BEFORE VS AFTER SHOWCASE */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ArrowRightLeft size={20} className="text-indigo-600" />
              Before vs. After: Why Hindsight Memory Matters
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Runs the exact same spend scenario through Groq twice — once stateless, once grounded in Hindsight Cloud memory.
            </p>
          </div>
          <button
            onClick={handleCompare}
            disabled={comparing}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 shrink-0"
          >
            <Sparkles size={16} />
            {comparing ? 'Running live comparison...' : 'Run Before vs. After'}
          </button>
        </div>

        {/* Scenario selector */}
        <div className="flex flex-wrap gap-2 mb-4">
          {DEMO_SCENARIOS.map((item) => (
            <button
              key={item.id}
              onClick={() => setScenario(item)}
              className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all ${
                scenario.id === item.id
                  ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Custom scenario fields */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
          <input
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
            value={scenario.merchant}
            onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', merchant: e.target.value }))}
            placeholder="Merchant"
          />
          <input
            type="number"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
            value={scenario.amount}
            onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', amount: Number(e.target.value) || 0 }))}
            placeholder="Amount (₹)"
          />
          <input
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
            value={scenario.category}
            onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', category: e.target.value }))}
            placeholder="Category"
          />
          <input
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
            value={scenario.timeOfDay}
            onChange={(e) => setScenario((s) => ({ ...s, id: 'custom', timeOfDay: e.target.value }))}
            placeholder="Time / context"
          />
        </div>

        {/* Comparison Results */}
        {comparison ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Without Hindsight Memory
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600">
                    0 memories used
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {comparison.withoutMemory.response}
                </p>
              </div>
              <p className="text-[11px] text-slate-400 mt-4">
                Generic advice — forgets goals, tone preference, payday habits, and ignored nudges.
              </p>
            </div>

            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50/50 p-5 flex flex-col gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    With Hindsight Memory
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
                    {comparison.withMemory.memoriesUsed} memories recalled
                  </span>
                </div>
                <p className="text-sm text-slate-900 font-medium leading-relaxed whitespace-pre-wrap">
                  {comparison.withMemory.response}
                </p>
              </div>

              {comparison.withMemory.reflectionSummary && (
                <div className="p-3 rounded-xl bg-white border border-emerald-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mb-1 flex items-center gap-1">
                    <Lightbulb size={12} /> Hindsight Reflect Synthesis
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {comparison.withMemory.reflectionSummary}
                  </p>
                </div>
              )}

              <div>
                <p className="text-[11px] font-semibold text-slate-600 mb-2">
                  Close the learning loop — retain how Aditi reacted:
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleFeedback('Followed')}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                      feedbackSent === 'Followed'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
                    }`}
                  >
                    <CheckCircle2 size={14} /> Followed (saved ₹{comparison.scenario.amount})
                  </button>
                  <button
                    onClick={() => handleFeedback('Delayed')}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                      feedbackSent === 'Delayed'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-amber-700 border-amber-300 hover:bg-amber-50'
                    }`}
                  >
                    <Clock size={14} /> Delayed
                  </button>
                  <button
                    onClick={() => handleFeedback('Ignored')}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                      feedbackSent === 'Ignored'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-rose-700 border-rose-300 hover:bg-rose-50'
                    }`}
                  >
                    <XCircle size={14} /> Ignored
                  </button>
                </div>
              </div>

              {comparison.withMemory.recalledMemories?.length > 0 && (
                <details className="text-xs text-slate-600">
                  <summary className="cursor-pointer font-semibold text-emerald-800">
                    Inspect {comparison.withMemory.recalledMemories.length} recalled memories used
                  </summary>
                  <ul className="mt-2 space-y-1.5 pl-4 list-disc">
                    {comparison.withMemory.recalledMemories.map((m) => (
                      <li key={m.id}>{m.text}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Click <strong>Run Before vs. After</strong> above to watch Hindsight transform a generic nudge into a personalized coaching intervention.
          </div>
        )}
      </section>

      {/* RETAIN / RECALL / REFLECT TOOLS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Retain */}
        <form onSubmit={handleRetain} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col gap-3">
          <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
            <PlusCircle size={16} className="text-blue-600" /> Retain New Memory
          </h4>
          <p className="text-xs text-slate-500">Teach the agent a preference, merchant alias, or goal note.</p>
          <select
            value={retainContext}
            onChange={(e) => setRetainContext(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-slate-50"
          >
            <option value="user-preference">Coaching Preference</option>
            <option value="merchant-alias">Merchant Alias / Rule</option>
            <option value="goal">Financial Goal</option>
            <option value="spending-pattern">Spending Trigger Note</option>
          </select>
          <textarea
            rows={3}
            value={retainText}
            onChange={(e) => setRetainText(e.target.value)}
            placeholder='e.g. "BigBasket counts as essential Groceries; only nudge me after 8 PM."'
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-slate-50 resize-none"
          />
          <button
            type="submit"
            disabled={retaining}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold py-2.5 rounded-xl"
          >
            {retaining ? 'Saving to Hindsight...' : 'Save Memory (retain)'}
          </button>
        </form>

        {/* Recall */}
        <form onSubmit={handleRecall} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col gap-3">
          <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
            <Search size={16} className="text-indigo-600" /> Recall Search
          </h4>
          <p className="text-xs text-slate-500">Query semantic + entity + temporal memory directly.</p>
          <input
            value={recallQuery}
            onChange={(e) => setRecallQuery(e.target.value)}
            placeholder="Ask what Hindsight knows..."
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-slate-50"
          />
          <button
            type="submit"
            disabled={recalling}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold py-2.5 rounded-xl"
          >
            {recalling ? 'Searching...' : 'Search Memories (recall)'}
          </button>
          {recallResults && (
            <div className="max-h-40 overflow-y-auto space-y-2 mt-1">
              {recallResults.length === 0 ? (
                <p className="text-xs text-slate-400">No matching memories found.</p>
              ) : (
                recallResults.map((r) => (
                  <div key={r.id} className="p-2.5 rounded-lg bg-indigo-50/60 border border-indigo-100 text-[11px] text-slate-700">
                    {r.text}
                  </div>
                ))
              )}
            </div>
          )}
        </form>

        {/* Reflect */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col gap-3">
          <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
            <Lightbulb size={16} className="text-amber-500" /> Reflect & Synthesize
          </h4>
          <p className="text-xs text-slate-500">Ask Hindsight to reason across all stored facts and form an updated habit profile.</p>
          <button
            onClick={handleReflect}
            disabled={reflecting}
            className="bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 text-xs font-semibold py-2.5 rounded-xl"
          >
            {reflecting ? 'Synthesizing...' : 'Generate Habit Reflection (reflect)'}
          </button>
          {reflection && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-slate-800 max-h-44 overflow-y-auto leading-relaxed">
              {reflection.text}
              <div className="text-[10px] text-amber-700 font-semibold mt-2">
                Grounded in {reflection.basedOnCount} source memory fact(s)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STORED MEMORIES INSPECTOR */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-slate-900 text-base">
            Stored Memory Bank ({memoryTotal} total)
          </h3>
          <div className="flex gap-2">
            <input
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter memories..."
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs bg-slate-50"
            />
            <button
              onClick={() => loadMemories(searchFilter)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
            >
              Filter
            </button>
          </div>
        </div>

        {loadingMemories ? (
          <p className="text-sm text-slate-500 py-6 text-center">Loading memories from Hindsight Cloud...</p>
        ) : memories.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No memories found yet. Click <strong>Seed 4-Week History</strong> above to populate the bank!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {memories.map((m) => (
              <div key={m.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                    {m.type || 'memory'}
                  </span>
                  {m.date && (
                    <span className="text-[10px] text-slate-400">
                      {new Date(m.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{m.text}</p>
                {Array.isArray(m.tags) && m.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {m.tags.map((t) => (
                      <span key={t} className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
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
