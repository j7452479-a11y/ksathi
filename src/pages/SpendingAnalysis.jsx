import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { useUser } from '../hooks/useUser';
import { Filter, Calendar, TrendingDown, ArrowUpRight, ArrowDownRight, MoreHorizontal } from 'lucide-react';
import VoiceInputButton from '../components/VoiceInputButton';
import { parseVoiceInput } from '../lib/aiLogic';
import LogSpendModal from '../components/LogSpendModal';
import { useState } from 'react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function SpendingAnalysis() {
  const { state, addTransaction } = useUser();
  const { data } = state;
  const [isLogSpendOpen, setIsLogSpendOpen] = useState(false);
  const [voiceData, setVoiceData] = useState({});
  const [period, setPeriod] = useState('Monthly');
  
  if (!data) return <div className="p-8 text-center text-text-secondary">Loading analysis data...</div>;

  const handleVoiceInput = (text) => {
    const parsed = parseVoiceInput(text);
    setVoiceData(parsed);
    setIsLogSpendOpen(true);
  };

  const scale = period === 'Monthly' ? 1 : period === 'Weekly' ? 0.3 : 0.1;
  const trendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Needs',
        data: [1200, 800, 2500, 1100, 2000, 1800, 900].map((v) => Math.round(v * scale)),
        backgroundColor: '#3b82f6',
        borderRadius: 6,
        barThickness: 12,
      },
      {
        label: 'Wants',
        data: [400, 200, 100, 1200, 300, 800, 200].map((v) => Math.round(v * scale)),
        backgroundColor: '#cbd5e1',
        borderRadius: 6,
        barThickness: 12,
      },
    ],
  };

  const trendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { stacked: true, grid: { display: false } },
      y: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9', drawBorder: false }, ticks: { display: false } },
    },
    plugins: {
      legend: { display: false }
    }
  };
  
  const defaultColors = ['#3b82f6', '#f43f5e', '#10b981'];
  
  const categoryData = {
      labels: data.spendingMix.labels,
      datasets: [{
          data: data.spendingMix.data,
          backgroundColor: data.spendingMix.colors || defaultColors,
          borderWidth: 0,
          hoverOffset: 4
      }]
  };
  
  const totalSpend = Math.max(1, data.spendingMix.data.reduce((a, b) => a + b, 0));

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col gap-8 px-6 py-8 font-display text-text-main dark:text-gray-300 transition-colors duration-200">
      
      {/* Header / Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
         <div>
            <h1 className="text-2xl font-bold text-text-header dark:text-white tracking-tight">Spending Analysis</h1>
            <p className="text-text-secondary dark:text-gray-400 text-sm mt-1">Overview for {period} Period</p>
         </div>
         <div className="flex items-center gap-3 bg-white dark:bg-white/5 p-1 rounded-xl shadow-sm border border-border-color dark:border-white/10">
            {['Monthly', 'Weekly', 'Daily'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-lg font-semibold transition-all text-xs ${
                  period === p ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                {p}
              </button>
            ))}
         </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Essential vs Impulse */}
         <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 flex flex-col items-center">
            <div className="flex justify-between items-center w-full mb-6">
                <h3 className="text-base font-bold text-text-header dark:text-white">Needs vs Wants</h3>
                <button className="text-text-secondary hover:text-primary transition-colors"><MoreHorizontal size={20} /></button>
            </div>
            
            <div className="relative w-48 h-48 flex items-center justify-center">
                <Pie data={categoryData} options={{ cutout: '75%', plugins: { legend: { display: false }, tooltip: { enabled: false } } }} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                   <span className="text-xs text-text-secondary font-semibold tracking-wider uppercase">Total</span>
                   <span className="text-2xl font-bold text-text-header dark:text-white tracking-tight">₹{(totalSpend/1000).toFixed(1)}k</span>
                </div>
            </div>
            
            <div className="flex items-center justify-between w-full mt-8 px-4">
               <div className="text-center">
                  <span className="block text-2xl font-bold text-blue-500 mb-1">{Math.round((data.spendingMix.data[0] / totalSpend) * 100)}%</span>
                  <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Needs</span>
               </div>
               <div className="h-8 w-px bg-border-color dark:bg-white/10"></div>
               <div className="text-center">
                  <span className="block text-2xl font-bold text-rose-500 mb-1">{Math.round((data.spendingMix.data[1] / totalSpend) * 100)}%</span>
                  <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Wants</span>
               </div>
            </div>
         </div>
         
         {/* Spending Trend */}
         <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 lg:col-span-2 flex flex-col">
            <div className="flex justify-between items-start mb-6">
               <div>
                   <h3 className="text-base font-bold text-text-header dark:text-white">Spending Trend</h3>
                   <p className="text-xs text-text-secondary mt-1">Comparison with last week</p>
               </div>
               <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-100 dark:border-emerald-500/20">
                    <TrendingDown size={14} /> 2% vs last month
               </span>
            </div>
            <div className="flex-1 min-h-[200px] w-full">
               <Bar data={trendData} options={trendOptions} />
            </div>
         </div>
         
         {/* Category Breakdown */}
         <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
               <h3 className="text-base font-bold text-text-header dark:text-white">Category Breakdown</h3>
               <button className="text-sm font-semibold text-primary hover:text-primary-hover transition-colors flex items-center gap-1">
                 View All <ArrowUpRight size={16} />
               </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {data.spendingMix.labels.map((cat, i) => (
                  <div key={cat} className="group p-4 rounded-xl bg-background-light dark:bg-white/5 border border-transparent hover:border-border-color dark:hover:border-white/10 transition-all cursor-default">
                     <div className="flex items-center gap-3 mb-3">
                        <div className="w-3 h-3 rounded-full shadow-sm ring-2 ring-white dark:ring-slate-800" style={{ background: categoryData.datasets[0].backgroundColor[i] }}></div>
                        <span className="text-sm font-semibold text-text-header dark:text-white">{cat}</span>
                     </div>
                     <div className="flex items-end justify-between mb-2">
                        <span className="text-2xl font-bold text-text-header dark:text-white group-hover:scale-105 transition-transform origin-left">
                            {Math.round((data.spendingMix.data[i] / totalSpend) * 100)}%
                        </span>
                        <span className="text-xs font-medium text-text-secondary">₹{data.spendingMix.data[i].toLocaleString()}</span>
                     </div>
                     <div className="h-1.5 w-full bg-border-color dark:bg-white/10 rounded-full overflow-hidden">
                        <div 
                            className="h-full rounded-full transition-all duration-500" 
                            style={{ width: `${(data.spendingMix.data[i] / totalSpend) * 100}%`,  background: categoryData.datasets[0].backgroundColor[i] }}
                        ></div>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </div>
      <div className="fixed bottom-6 right-24 z-50">
         <VoiceInputButton onSpeechResult={handleVoiceInput} />
      </div>
      
      {/* Voice Confirmation Modal */}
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
