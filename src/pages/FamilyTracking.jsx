import { useUser } from '../hooks/useUser';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Lock, Star, MessageCircle, AlertTriangle, ShieldCheck, Heart, TrendingDown } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function FamilyTracking() {
  const { state } = useUser();
  const { data } = state;
  
  if (!data) return <div className="p-8 text-center text-text-secondary">Loading family data...</div>;

  // Impulse Radar Mock Data
  const radarData = {
    labels: ['Impulsive', 'Planned'],
    datasets: [{
      data: [24, 76],
      backgroundColor: ['#3b82f6', '#e2e8f0'],
      borderWidth: 0,
      circumference: 180,
      rotation: 270,
    }]
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col gap-6 px-6 py-8 font-display text-text-main dark:text-gray-300 transition-colors duration-200">
       
       <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm border border-blue-100 dark:border-white/5">
          <div>
             <h2 className="text-2xl sm:text-3xl font-bold text-text-header dark:text-white flex items-center gap-3">
                Hi, {state.user ? state.user.name.split(' ')[0] : 'User'}'s Dad <span className="animate-wave origin-bottom-right inline-block">👋</span>
             </h2>
             <p className="text-text-secondary dark:text-blue-200 mt-2 text-sm sm:text-base">Let's check in on the family's financial journey.</p>
          </div>
          <button className="flex items-center gap-2 bg-white dark:bg-white/10 text-primary dark:text-white px-4 py-2 rounded-full text-xs font-bold shadow-sm hover:shadow-md transition-all border border-blue-100 dark:border-white/10">
             <ShieldCheck size={16} />
             Secure & Private Mode
          </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {/* Column 1: Impulse Radar */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 flex flex-col h-full transform hover:-translate-y-1 transition-transform duration-300">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-text-header dark:text-white">Impulse Radar</h3>
                <span className="text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300 px-2 py-1 rounded-lg">Safe Zone</span>
             </div>
             
             <div className="flex-1 relative flex items-center justify-center min-h-[160px]">
                <div className="w-[220px] h-[110px] relative">
                   <Doughnut data={radarData} options={{ maintainAspectRatio: false, cutout: '85%', plugins: { legend: { display: false }, tooltip: { enabled: false } } }} />
                   <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
                       <span className="text-4xl font-black text-text-header dark:text-white leading-none">24%</span>
                       <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mt-1">Impulsive</span>
                   </div>
                </div>
             </div>
             <p className="text-center text-sm text-text-secondary mt-6 flex items-center justify-center gap-1">
                Great job! Impulse buys dropped by <strong className="text-emerald-500 font-bold flex items-center"><TrendingDown size={14} className="mr-0.5" /> 5%</strong> this week.
             </p>
          </div>

          {/* Column 2: Goals */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-800 rounded-2xl shadow-lg shadow-blue-500/20 p-6 flex flex-col justify-between text-white h-full relative overflow-hidden group transform hover:-translate-y-1 transition-transform duration-300">
             {/* Decor */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-20 blur-3xl"></div>
             
             <div>
                <div className="flex items-center gap-2 mb-1">
                    <Heart size={18} className="text-pink-300 fill-pink-300/20" />
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-100">Top Family Goal</span>
                </div>
                <h3 className="text-2xl font-bold mb-1">Dream Bike Goal</h3>
                <p className="text-blue-100 text-sm opacity-90">Target: ₹15,000</p>
             </div>
             
             <div className="mt-8 relative z-10">
                <div className="flex items-end gap-2 mb-4">
                    <span className="text-4xl font-extrabold tracking-tight">₹10,000</span>
                    <span className="text-sm font-medium text-blue-100 mb-1.5 opacity-80">saved</span>
                </div>
                <div className="h-2.5 bg-black/20 rounded-full overflow-hidden mb-4 backdrop-blur-sm">
                   <div className="h-full bg-white rounded-full w-2/3 shadow-[0_0_15px_rgba(255,255,255,0.5)]"></div>
                </div>
                <div className="flex items-start gap-3 bg-white/10 rounded-lg p-3 backdrop-blur-md border border-white/10">
                   <div className="mt-0.5 w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-sm">
                      <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                   </div>
                   <p className="text-xs font-medium leading-relaxed">
                      On track to complete in <strong className="text-white">2 months</strong>! Keep it up.
                   </p>
                </div>
             </div>
          </div>

          {/* Column 3: Alerts & Actions */}
          <div className="flex flex-col gap-6">
             <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/30 rounded-2xl p-5 flex gap-4 shadow-sm">
                <div className="bg-amber-100 dark:bg-amber-800/20 p-2.5 rounded-full h-fit text-amber-600 dark:text-amber-400">
                    <AlertTriangle size={20} />
                </div>
                <div className="flex-1">
                   <h4 className="text-sm font-bold text-amber-900 dark:text-amber-100 mb-1">Alert: Gaming Spend</h4>
                   <p className="text-xs text-amber-800 dark:text-amber-200/80 mb-3 leading-relaxed">
                      In-app purchases are up <strong className="font-bold">15%</strong> this weekend.
                   </p>
                   <button className="w-full bg-white dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/30 py-2 rounded-lg text-xs font-bold text-amber-800 dark:text-amber-100 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors shadow-sm">
                      Check Details →
                   </button>
                </div>
             </div>
             
             <div className="grid grid-cols-2 gap-4 flex-1">
                <button className="bg-surface-light dark:bg-surface-dark border border-border-color dark:border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 shadow-soft hover:border-primary/50 hover:shadow-md transition-all group">
                   <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full text-primary group-hover:scale-110 transition-transform">
                        <Lock size={20} />
                   </div>
                   <span className="text-xs font-bold text-text-header dark:text-white">Unlock Allowance</span>
                </button>
                <button className="bg-surface-light dark:bg-surface-dark border border-border-color dark:border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 shadow-soft hover:border-amber-400/50 hover:shadow-md transition-all group">
                   <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-full text-amber-500 group-hover:scale-110 transition-transform">
                        <Star size={20} className="fill-current" />
                   </div>
                   <span className="text-xs font-bold text-text-header dark:text-white">Send Kudos</span>
                </button>
             </div>
          </div>
       </div>
       
       <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-5 flex items-center gap-5 sm:gap-6 mt-2 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full text-primary flex-shrink-0">
             <MessageCircle size={24} />
          </div>
          <div className="flex-1">
             <h4 className="text-sm font-bold text-text-header dark:text-white mb-1">Let's Talk Money</h4>
             <p className="text-sm text-text-secondary font-medium italic">"I noticed you saved on snacks. Are you putting that towards the new game?" <span className="text-[10px] not-italic font-bold text-primary bg-primary/10 px-2 py-0.5 rounded ml-2">SCRIPT</span></p>
          </div>
          <button className="hidden sm:block text-xs font-bold text-text-secondary hover:text-primary transition-colors">Start Chat</button>
       </div>

    </div>
  );
}
