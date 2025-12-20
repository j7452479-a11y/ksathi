import { useUser } from '../hooks/useUser';
import SafetyDial from '../components/SafetyDial';
import SpendingMixChart from '../components/SpendingMixChart';
import RecentTransactions from '../components/RecentTransactions';
import VoiceInputButton from '../components/VoiceInputButton';
import { Sparkles, Plus, ArrowRight, Mic, Wallet, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { parseVoiceInput } from '../lib/aiLogic';
import LogSpendModal from '../components/LogSpendModal';

export default function Dashboard() {
  const { state, addTransaction } = useUser();
  const { data, loading } = state;
  const [isLogSpendOpen, setIsLogSpendOpen] = useState(false);
  const [voiceData, setVoiceData] = useState({});

  if (loading || !data) return <div className="p-8 text-center text-text-secondary">Loading Dashboard...</div>;
  
  // Calculate DDSB for the dial
  const ddsb = Math.floor((data.liquidSavings - data.shortTermDebt) / Math.max(1, data.avgDailyEssential));

  const handleVoiceInput = (text) => {
    const parsed = parseVoiceInput(text);
    setVoiceData(parsed);
    setIsLogSpendOpen(true);
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col gap-8 px-6 py-8 font-display text-text-main dark:text-gray-300 transition-colors duration-200">
      
      {/* Welcome & AI Insight */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-lg shadow-blue-500/20 relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-16 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/20 rounded-full translate-y-24 -translate-x-12 blur-2xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
           <div className="flex gap-4 items-start max-w-2xl">
              <div className="bg-white/20 backdrop-blur-md p-3 rounded-xl shadow-inner border border-white/10 hidden sm:block">
                <Sparkles className="text-yellow-300" size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-blue-50 mb-1 flex items-center gap-2">
                   <Sparkles className="text-yellow-300 sm:hidden" size={18} /> Kuber Insight
                </h3>
                <p className="text-lg sm:text-xl font-medium leading-relaxed text-white">
                  "Great job! You saved <span className="font-bold text-yellow-300 border-b-2 border-yellow-300/30">₹200</span> by cooking at home yesterday. Your crisis runway is looking stable."
                </p>
              </div>
           </div>
           
           <div className="flex flex-wrap gap-3 w-full md:w-auto">
               <button className="flex-1 md:flex-none bg-white text-primary hover:bg-blue-50 px-5 py-2.5 rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-2">
                  Ask Coach
               </button>
               <button 
                onClick={() => {
                    setVoiceData({});
                    setIsLogSpendOpen(true);
                }} 
                className="flex-1 md:flex-none bg-blue-800/40 hover:bg-blue-800/60 text-white border border-white/20 px-5 py-2.5 rounded-xl text-sm font-bold backdrop-blur-sm transition-all active:scale-95 flex items-center justify-center gap-2"
               >
                  <Plus size={18} /> Log Spend
               </button>
           </div>
        </div>
      </div>
    
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 flex flex-col gap-6 sm:gap-8">
          {/* Main Safety Dial (DDSB) */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 sm:p-8 flex flex-col items-center justify-center min-h-[400px]">
             <SafetyDial ddsb={ddsb} />
          </div>
          
           <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-text-header dark:text-white flex items-center gap-2">
                    <TrendingUp size={20} className="text-primary" /> Active Goals
                </h3>
                <button className="text-primary hover:text-primary-hover text-sm font-bold hover:underline bg-transparent">+ New Goal</button>
             </div>
             
             <div className="space-y-5">
                {data.goals.map(goal => (
                    <div key={goal.id} className="group">
                       <div className="flex justify-between text-sm mb-2">
                          <span className="font-semibold text-text-header dark:text-white group-hover:text-primary transition-colors">{goal.name}</span>
                          <span className="text-text-secondary font-medium">₹{goal.current.toLocaleString()} <span className="text-xs opacity-70">/ ₹{goal.target.toLocaleString()}</span></span>
                       </div>
                       <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.1)] relative overflow-hidden" 
                            style={{ width: `${(goal.current / goal.target) * 100}%`, background: goal.color }}
                          >
                             <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
                          </div>
                       </div>
                    </div>
                 ))}
             </div>
          </div>
        </div>
        
        {/* Right Column (1/3) */}
        <div className="flex flex-col gap-6 sm:gap-8">
           <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6">
                <div className="mb-4">
                    <h3 className="text-lg font-bold text-text-header dark:text-white mb-1">Spending Mix</h3>
                    <p className="text-xs text-text-secondary">Needs vs Wants Breakdown</p>
                </div>
                <SpendingMixChart data={data.spendingMix} />
           </div>

           <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 flex flex-col h-full">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-text-header dark:text-white flex items-center gap-2">
                        <Wallet size={18} className="text-emerald-500" /> Recent
                    </h3>
                    <button className="p-1 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors">
                        <ArrowRight size={18} className="text-text-secondary" />
                    </button>
                </div>
                <RecentTransactions transactions={data.recentTransactions} />
           </div>
        </div>
      </div>
      
      {/* Floating Voice Button */}
      <div className="fixed bottom-6 right-6 z-50">
         <VoiceInputButton onSpeechResult={handleVoiceInput} />
      </div>
      
      {/* Log Spend Modal */}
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


