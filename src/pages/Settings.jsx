import { useState } from 'react';
import toast from 'react-hot-toast';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useUser } from '../hooks/useUser';
import { useAgent } from '../hooks/useAgent';

export default function Settings() {
  const { state, logout } = useUser();
  const { hindsightStatus } = useAgent();
  const user = state.user;

  const [name, setName] = useState(user?.name || 'Aditi Sharma');
  const [email, setEmail] = useState(user?.email || 'aditi.sharma@kuber-saathi.in');
  const [role, setRole] = useState('Product Analyst');
  const [city, setCity] = useState('Pune');

  const [tone, setTone] = useState('Warm');
  const [language, setLanguage] = useState('Hinglish');
  const [frequency, setFrequency] = useState('Medium');

  return (
    <div className="flex flex-col gap-5 max-w-4xl pb-20">
      {/* Profile Details */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4">
        <div>
          <h3 className="text-[15px] font-bold text-slate-900">Profile Details</h3>
          <p className="text-xs text-slate-500 mt-0.5 font-mono">
            Bank ID: {hindsightStatus?.bankId || 'kuber-saathi-user-123'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Role</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => toast.success(`Profile saved for ${name}`)}
            className="px-5 py-2.5 rounded-xl bg-[#0b1220] hover:bg-slate-800 text-white text-xs font-semibold border-0"
          >
            Save Profile
          </button>
        </div>
      </section>

      {/* Coach Preferences */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col gap-4">
        <h3 className="text-[15px] font-bold text-slate-900">Coach Preferences</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Tone</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white outline-none focus:border-emerald-500"
            >
              <option>Warm</option>
              <option>Balanced</option>
              <option>Strict</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white outline-none focus:border-emerald-500"
            >
              <option>Hinglish</option>
              <option>English</option>
              <option>Hindi</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white outline-none focus:border-emerald-500"
            >
              <option>Medium</option>
              <option>Real-time</option>
              <option>Daily Digest</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            onClick={() => toast.success(`Coach updated: ${tone} · ${language} · ${frequency}`)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold border-0"
          >
            Save Preferences
          </button>
        </div>
      </section>

      {/* Data & Demo Controls */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-[15px] font-bold text-slate-900">Data &amp; Demo Controls</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          Local auth cache and session controls. Hindsight Cloud bank remains safely isolated under{' '}
          <code>{hindsightStatus?.bankId || 'kuber-saathi-user-123'}</code>.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              localStorage.clear();
              toast.success('Local session cache reset.');
              window.location.reload();
            }}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <RotateCcw size={13} /> Reset Local Cache
          </button>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <Trash2 size={13} /> Sign Out Session
          </button>
        </div>
      </section>
    </div>
  );
}
