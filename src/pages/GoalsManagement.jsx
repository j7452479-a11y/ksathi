import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Target, X } from 'lucide-react';
import { useUser } from '../hooks/useUser';

export default function GoalsManagement() {
  const { state, addGoal, updateGoal } = useUser();
  const { data } = state;
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);

  const [tone, setTone] = useState('Warm');
  const [language, setLanguage] = useState('Hinglish');
  const [frequency, setFrequency] = useState('Medium (Balanced)');

  if (!data) return <div className="p-8 text-center text-slate-500">Loading financial data...</div>;

  return (
    <div className="flex flex-col gap-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Your Financial Goals</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            CoachGuardian ties every nudge to your active goal targets.
          </p>
        </div>
        <button
          onClick={() => setIsAddGoalOpen(true)}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold border-0 flex items-center gap-1.5 w-fit"
        >
          <Plus size={15} /> Create Goal
        </button>
      </div>

      {/* 3-Column Goal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {data.goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
          const badgeClass =
            goal.priority === 'High' && goal.color === '#f43f5e'
              ? 'bg-rose-500 text-white'
              : goal.priority === 'Medium'
              ? 'bg-blue-500 text-white'
              : 'bg-emerald-500 text-white';

          return (
            <div key={goal.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${badgeClass}`}>
                  {goal.priority || 'Active'} Priority
                </span>
                <Target size={16} className="text-slate-400" />
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">{goal.name}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  <strong className="text-slate-900">₹{goal.current.toLocaleString('en-IN')}</strong> of ₹
                  {goal.target.toLocaleString('en-IN')} ({pct}%)
                </p>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-2.5">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: goal.color || '#10b981' }}
                  />
                </div>
              </div>

              <button
                onClick={() => setSelectedGoal(goal)}
                className="w-full py-2 rounded-xl border border-slate-200 hover:bg-slate-50 bg-white text-xs font-semibold text-slate-700"
              >
                + Add Funds
              </button>
            </div>
          );
        })}
      </div>

      {/* Horizontal Coach Settings Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4">
        <div>
          <h3 className="text-[15px] font-bold text-slate-900">Coach Settings</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Tune how CoachGuardian talks to you when a spending trigger is detected.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">Tone</label>
            <div className="grid grid-cols-3 gap-2">
              {['Warm', 'Balanced', 'Strict'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    tone === t
                      ? 'bg-[#0b1220] text-white border-[#0b1220]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">Language</label>
            <div className="grid grid-cols-2 gap-2">
              {['Hinglish', 'English'].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLanguage(l)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    language === l
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">Nudge Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:border-emerald-500"
            >
              <option>Medium (Balanced)</option>
              <option>Real-time</option>
              <option>Daily Digest</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            onClick={() => toast.success(`Saved: ${tone} tone · ${language} · ${frequency}`)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold border-0"
          >
            Save Coach Preferences
          </button>
        </div>
      </div>

      {isAddGoalOpen && (
        <AddGoalModal
          onClose={() => setIsAddGoalOpen(false)}
          onAdd={addGoal}
        />
      )}
      {selectedGoal && (
        <AddFundsModal
          goal={selectedGoal}
          onClose={() => setSelectedGoal(null)}
          onUpdate={updateGoal}
        />
      )}
    </div>
  );
}

function AddGoalModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || Number(target) <= 0) return;
    onAdd({ name: name.trim(), target: Number(target), color: '#10b981', priority: 'Medium' });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-base text-slate-900">Create New Goal</h3>
          <button onClick={onClose} className="bg-transparent border-0 text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <input
            placeholder="Goal Name (e.g. Emergency Fund)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <input
            placeholder="Target Amount (₹)"
            type="number"
            min="1"
            required
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-semibold text-sm border-0">
            Create Goal
          </button>
        </form>
      </div>
    </div>
  );
}

function AddFundsModal({ goal, onClose, onUpdate }) {
  const [amount, setAmount] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Number(amount) <= 0) return;
    onUpdate(goal.id, Number(amount));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-base text-slate-900 truncate pr-4">Add Funds to {goal.name}</h3>
          <button onClick={onClose} className="bg-transparent border-0 text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <input
            placeholder="Amount (₹)"
            type="number"
            min="1"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-semibold text-sm border-0">
            Confirm &amp; Add
          </button>
        </form>
      </div>
    </div>
  );
}
