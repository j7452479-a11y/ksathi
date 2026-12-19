import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { useUser } from '../hooks/useUser';
import VoiceInputButton from '../components/VoiceInputButton';
import { parseVoiceInput } from '../lib/aiLogic';
import LogSpendModal from '../components/LogSpendModal';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function SpendingAnalysis() {
  const { state, addTransaction } = useUser();
  const { data } = state;
  const [isLogSpendOpen, setIsLogSpendOpen] = useState(false);
  const [voiceData, setVoiceData] = useState({});
  const [period, setPeriod] = useState('Monthly');

  if (!data) return <div className="p-8 text-center text-slate-500">Loading analysis data...</div>;

  const mixValues = data.spendingMix?.data || [0, 0, 0];
  const needs = Number(mixValues[0] || 0);
  const wants = Number(mixValues[1] || 0);
  const investments = Number(mixValues[2] || 0);
  const scale = period === 'Monthly' ? 1 : period === 'Weekly' ? 0.3 : 0.1;

  const handleVoiceInput = (text) => {
    setVoiceData(parseVoiceInput(text));
    setIsLogSpendOpen(true);
  };

  const donutData = {
    labels: ['Needs', 'Wants'],
    datasets: [
      {
        data: [needs, wants],
        backgroundColor: ['#3b82f6', '#f43f5e'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const trendData = {
    labels: ['27 Nov', '29 Nov', '1 Dec', '3 Dec', '4 Dec', '5 Dec', '10 Dec', '12 Dec', '14 Dec', '16 Dec'],
    datasets: [
      {
        label: 'Needs',
        data: [1800, 0, 0, 0, 2600, 11800, 0, 0, 0, 900].map((v) => Math.round(v * scale)),
        backgroundColor: '#3b82f6',
        borderRadius: 6,
      },
      {
        label: 'Wants',
        data: [0, 1500, 900, 1300, 0, 0, 3500, 0, 0, 0].map((v) => Math.round(v * scale)),
        backgroundColor: '#f43f5e',
        borderRadius: 6,
      },
      {
        label: 'Investments',
        data: [0, 0, 0, 0, 0, 0, 0, 4000, 5200, 0].map((v) => Math.round(v * scale)),
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
    ],
  };

  const categories = [
    { name: 'Bills & Utilities', count: 2, amount: 14150 },
    { name: 'Investments', count: 2, amount: investments },
    { name: 'Shopping', count: 1, amount: 3499 },
    { name: 'Groceries', count: 2, amount: 3250 },
    { name: 'Food & Dining', count: 4, amount: 3171 },
    { name: 'Entertainment', count: 1, amount: 1280 },
    { name: 'Health', count: 1, amount: 820 },
    { name: 'Transport', count: 1, amount: 180 },
  ];

  return (
    <div className="flex flex-col gap-5 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Spending Analysis</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Showing {data.recentTransactions?.length || 0} recent transactions for {period.toLowerCase()} view
          </p>
        </div>
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 gap-1 w-fit">
          {['Monthly', 'Weekly', 'Daily'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border-0 transition-colors ${
                period === p ? 'bg-[#0b1220] text-white' : 'bg-transparent text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-semibold text-blue-600">Needs</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹{Math.round(needs * scale).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-semibold text-rose-500">Wants</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹{Math.round(wants * scale).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-semibold text-emerald-600">Investments</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹{Math.round(investments * scale).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
          <h3 className="text-[15px] font-bold text-slate-900 mb-4">Needs vs. Wants</h3>
          <div className="h-48 flex items-center justify-center">
            <Doughnut
              data={donutData}
              options={{ cutout: '68%', maintainAspectRatio: false, animation: { duration: 0 }, plugins: { legend: { display: false } } }}
            />
          </div>
          <div className="flex items-center justify-center gap-5 text-xs font-semibold text-slate-700 mt-4">
            <span className="flex items-center gap-1.5">
              <span style={{ width: 8, height: 8, borderRadius: '9999px', backgroundColor: '#3b82f6' }} />
              Needs ₹{needs.toLocaleString('en-IN')}
            </span>
            <span className="flex items-center gap-1.5">
              <span style={{ width: 8, height: 8, borderRadius: '9999px', backgroundColor: '#f43f5e' }} />
              Wants ₹{wants.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
          <h3 className="text-[15px] font-bold text-slate-900 mb-4">Stacked Spend Trend</h3>
          <div className="flex-1 min-h-[220px]">
            <Bar
              data={trendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 0 },
                scales: {
                  x: { stacked: true, grid: { display: false } },
                  y: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9' } },
                },
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div>
        <h3 className="text-[15px] font-bold text-slate-900 mb-3">Category Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="bg-white rounded-2xl border border-slate-200 px-5 py-4 shadow-sm flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold text-slate-900">{cat.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {cat.count} {cat.count === 1 ? 'transaction' : 'transactions'}
                </div>
              </div>
              <div className="text-sm font-extrabold text-slate-900">
                ₹{Math.round(cat.amount * scale).toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>
      </div>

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
