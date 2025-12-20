import { useState } from 'react';

export default function LogSpendModal({ onClose, onAdd, initialData = {} }) {
   const [amount, setAmount] = useState(initialData.amount || '');
   const [category, setCategory] = useState(initialData.category || 'Groceries');
   const [type, setType] = useState(initialData.type || 'Needs');
   const [merchant, setMerchant] = useState(initialData.merchant || 'Manual Entry');
   
   const handleSubmit = (e) => {
      e.preventDefault();
      if (!amount) return;
      onAdd({
         merchant: merchant === 'Manual Entry' && initialData.merchant ? initialData.merchant : merchant,
         amount: parseFloat(amount),
         category,
         type,
         date: "Today"
      });
      onClose();
   };

   return (
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
         <div className="bg-surface-light dark:bg-surface-dark w-full max-w-sm rounded-2xl shadow-xl border border-border-color dark:border-white/10 overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-border-color dark:border-white/10 flex justify-between items-center bg-background-light/50 dark:bg-white/5">
                <h3 className="font-bold text-lg text-text-header dark:text-white">Log Transaction</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
               <div>
                  <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5 block">Amount</label>
                  <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-bold">₹</span>
                      <input 
                          type="number" 
                          placeholder="0.00" 
                          value={amount} 
                          onChange={e => setAmount(e.target.value)}
                          className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl pl-8 pr-4 py-3 text-lg font-bold text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                          autoFocus
                       />
                  </div>
               </div>
               
               <div>
                  <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5 block">Category</label>
                  <select 
                    value={category} 
                    onChange={e => setCategory(e.target.value)} 
                    className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl px-4 py-2.5 text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none cursor-pointer"
                  >
                     <option>Food & Dining</option>
                     <option>Groceries</option>
                     <option>Transport</option>
                     <option>Shopping</option>
                     <option>Entertainment</option>
                     <option>Bills & Utilities</option>
                  </select>
               </div>

               <div>
                   <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5 block">Type</label>
                   <div className="flex gap-3">
                      <button 
                        type="button" 
                        onClick={() => setType('Needs')} 
                        className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all border ${type === 'Needs' ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400' : 'bg-background-light border-transparent text-text-secondary hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10'}`}
                      >
                        Needs
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setType('Wants')} 
                        className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all border ${type === 'Wants' ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-400' : 'bg-background-light border-transparent text-text-secondary hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10'}`}
                      >
                        Wants
                      </button>
                   </div>
               </div>
               
               {initialData.originalText && (
                   <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-500/30">
                       <p className="text-xs text-blue-600 dark:text-blue-300 italic">"You said: {initialData.originalText}"</p>
                   </div>
               )}

               <div className="pt-2 flex gap-3">
                   <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-text-secondary hover:bg-slate-100 dark:hover:bg-white/5 transition-all">Cancel</button>
                   <button type="submit" className="flex-[2] bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/25 active:scale-[0.98] transition-all">
                        Save Transaction
                   </button>
               </div>
            </form>
         </div>
      </div>
   );
}
