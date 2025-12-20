import { useUser } from '../hooks/useUser';
import CoachSettings from '../components/CoachSettings';
import { Plus, Edit2, Lightbulb, X, TrendingUp, Target, ArrowRight } from 'lucide-react';
import { useState } from 'react';

export default function GoalsManagement() {
  const { state, addGoal, updateGoal } = useUser();
  const { data } = state;
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [isAddFundsOpen, setIsAddFundsOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);

  if (!data) return <div className="p-8 text-center text-text-secondary">Loading financial data...</div>;

  const handleOpenAddFunds = (goal) => {
     setSelectedGoal(goal);
     setIsAddFundsOpen(true);
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col xl:flex-row items-start gap-8 px-6 py-8 font-display text-text-main dark:text-gray-300 transition-colors duration-200">
      
      {/* Left Column: Goals */}
      <div className="flex-1 w-full min-w-0 flex flex-col gap-6">
         <div className="flex justify-between items-end">
            <div>
               <h1 className="text-2xl font-bold text-text-header dark:text-white tracking-tight">Financial Goals</h1>
               <p className="text-text-secondary dark:text-gray-400 text-sm mt-1">Define your targets. We'll set the nudges to get you there.</p>
            </div>
            <button 
                onClick={() => setIsAddGoalOpen(true)} 
                className="hidden sm:flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95"
            >
               <Plus size={18} />
               New Goal
            </button>
         </div>

         {/* Mobile Add Button */}
         <button 
            onClick={() => setIsAddGoalOpen(true)}
            className="sm:hidden w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md shadow-blue-500/20 active:scale-95 transition-all"
         >
            <Plus size={18} /> Add New Goal
         </button>
         
         <div className="flex flex-col gap-5">
            {data.goals.map(goal => {
               const percentage = Math.round((goal.current / goal.target) * 100);
               return (
                <div key={goal.id} className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-5 flex flex-col sm:flex-row gap-6 transition-transform hover:scale-[1.01] duration-300">
                   {/* Visual/Image Placeholder */}
                   <div className="w-full sm:w-32 h-32 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 rounded-xl flex items-center justify-center flex-shrink-0 text-primary/20 dark:text-white/20">
                        <Target size={40} />
                   </div>
                   
                   <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                         <div className="flex justify-between items-start mb-1">
                            <div className="flex flex-col">
                                {goal.priority && (
                                    <span className="inline-block w-fit mb-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-rose-50 text-rose-500 dark:bg-rose-500/20 dark:text-rose-300">
                                        {goal.priority} Priority
                                    </span>
                                )}
                                <h3 className="text-lg font-bold text-text-header dark:text-white truncate pr-4">{goal.name}</h3>
                            </div>
                            <button className="text-text-secondary hover:text-primary transition-colors bg-transparent p-1">
                                <Edit2 size={16} />
                            </button>
                         </div>
                         <p className="text-xs text-text-secondary flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Strategy active
                         </p>
                      </div>
                      
                      <div className="my-4">
                         <div className="flex items-baseline justify-between mb-2">
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold text-text-header dark:text-white">₹{goal.current.toLocaleString()}</span>
                                <span className="text-xs text-text-secondary font-medium">/ ₹{goal.target.toLocaleString()}</span>
                            </div>
                            <span className="text-sm font-bold text-primary">{percentage}%</span>
                         </div>
                         <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div 
                                className="h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
                                style={{ width: `${percentage}%`, background: goal.color || '#3b82f6' }}
                            ></div>
                         </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-3 border-t border-dashed border-border-color dark:border-white/10">
                         <div className="flex items-center gap-2 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg">
                            <Lightbulb size={14} className="fill-current" />
                            <span>AI Suggestion: Save ₹50 today</span>
                         </div>
                         <button 
                            onClick={() => handleOpenAddFunds(goal)} 
                            className="text-sm font-semibold text-primary hover:text-primary-hover hover:underline decoration-2 underline-offset-4 flex items-center gap-1 transition-all"
                         >
                            + Add Funds
                         </button>
                      </div>
                   </div>
                </div>
               );
            })}
         </div>
      </div>
      
      {/* Right Column: Settings */}
      <div className="w-full xl:w-80 flex-shrink-0 flex flex-col gap-6">
         {/* Wrapped CoachSettings to ensure specific styling if needed, or rely on its own */}
         <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft overflow-hidden">
             <CoachSettings />
         </div>
         
         <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
            {/* Abstract Background Shapes */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-10 translate-x-10 blur-2xl group-hover:bg-white/10 transition-colors"></div>
            
            <div className="flex items-center gap-2 mb-3 relative z-10">
               <div className="bg-yellow-400/20 p-1.5 rounded-lg text-yellow-300">
                    <Lightbulb size={18} className="fill-current" />
               </div>
               <h4 className="text-sm font-bold tracking-wide uppercase text-yellow-100">Pro Tip</h4>
            </div>
            <p className="text-sm leading-relaxed text-indigo-100 relative z-10">
               Setting a <strong className="text-white">Strict Mentor</strong> tone works best for short-term debt repayment goals. It keeps you accountable!
            </p>
         </div>
      </div>

       {/* Modals */}
       {isAddGoalOpen && <AddGoalModal onClose={() => setIsAddGoalOpen(false)} onAdd={addGoal} />}
       {isAddFundsOpen && selectedGoal && (
           <AddFundsModal goal={selectedGoal} onClose={() => setIsAddFundsOpen(false)} onUpdate={updateGoal} />
       )}
    </div>
  );
}

function AddGoalModal({ onClose, onAdd }) {
    const [name, setName] = useState('');
    const [target, setTarget] = useState('');
    
    const handleSubmit = (e) => {
        e.preventDefault();
        onAdd({ name, target: Number(target), color: '#3b82f6' });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
           <div className="bg-surface-light dark:bg-surface-dark w-full max-w-md rounded-2xl shadow-xl border border-border-color dark:border-white/10 overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
              <div className="px-6 py-4 border-b border-border-color dark:border-white/10 flex justify-between items-center bg-background-light/50 dark:bg-white/5">
                 <h3 className="font-bold text-lg text-text-header dark:text-white">Create New Goal</h3>
                 <button onClick={onClose} className="text-text-secondary hover:text-red-500 transition-colors bg-transparent p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20">
                    <X size={20} />
                 </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
                 <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Goal Name</label>
                    <input 
                        placeholder="e.g. Emergency Fund" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                        className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl px-4 py-2.5 text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium placeholder:text-text-secondary/50" 
                        autoFocus
                    />
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Target Amount (₹)</label>
                    <input 
                        placeholder="e.g. 50000" 
                        type="number" 
                        value={target} 
                        onChange={e => setTarget(e.target.value)} 
                        className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl px-4 py-2.5 text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium placeholder:text-text-secondary/50" 
                    />
                 </div>
                 <div className="pt-2">
                    <button className="w-full bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/25 active:scale-[0.98] transition-all">
                        Create Goal
                    </button>
                 </div>
              </form>
           </div>
        </div>
    );
}

function AddFundsModal({ goal, onClose, onUpdate }) {
    const [amount, setAmount] = useState('');
    
    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdate(goal.id, Number(amount));
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
           <div className="bg-surface-light dark:bg-surface-dark w-full max-w-sm rounded-2xl shadow-xl border border-border-color dark:border-white/10 overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
              <div className="px-6 py-4 border-b border-border-color dark:border-white/10 flex justify-between items-center bg-background-light/50 dark:bg-white/5">
                 <h3 className="font-bold text-lg text-text-header dark:text-white truncate pr-4">Add Funds to {goal.name}</h3>
                 <button onClick={onClose} className="text-text-secondary hover:text-red-500 transition-colors bg-transparent p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20">
                    <X size={20} />
                 </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
                 <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Amount to Add (₹)</label>
                    <input 
                        placeholder="e.g. 1000" 
                        type="number" 
                        value={amount} 
                        onChange={e => setAmount(e.target.value)} 
                        className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl px-4 py-2.5 text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium placeholder:text-text-secondary/50" 
                        autoFocus 
                    />
                 </div>
                 <div className="pt-2">
                    <button className="w-full bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/25 active:scale-[0.98] transition-all">
                        Confirm & Add
                    </button>
                 </div>
              </form>
           </div>
        </div>
    );
}
