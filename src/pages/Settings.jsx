import { useUser } from '../hooks/useUser';

export default function Settings() {
  const { state, logout } = useUser();
  const { user } = state;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex items-start gap-8 px-6 py-8 font-display text-text-main dark:text-gray-300 transition-colors duration-200">
        <main className="flex-1 flex flex-col gap-6 w-full min-w-0">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h1 className="text-2xl font-bold text-text-header dark:text-white tracking-tight">Settings</h1>
                    <p className="text-text-secondary dark:text-gray-400 text-sm mt-1">Manage your profile, preferences, and connected accounts.</p>
                </div>
                <button onClick={logout} className="hidden sm:block text-sm font-medium text-red-500 hover:text-red-600 transition-colors">Log Out</button>
            </div>
            
            <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-5 flex items-center gap-5">
                <div className="relative">
                    <div className="bg-center bg-no-repeat bg-cover rounded-full size-20 border-2 border-white dark:border-slate-700 shadow-md flex items-center justify-center text-4xl bg-blue-100 text-blue-500">
                        {user?.avatar || '👤'}
                    </div>
                    <button className="absolute bottom-0 right-0 bg-surface-light dark:bg-slate-700 border border-border-color dark:border-slate-600 text-text-secondary rounded-full p-1.5 hover:text-primary shadow-sm transition-colors">
                        <span className="material-symbols-outlined text-xs block">edit</span>
                    </button>
                </div>
                <div className="flex-1">
                    <h2 className="text-lg font-bold text-text-header dark:text-white">{user?.name || 'Guest User'}</h2>
                    <div className="flex items-center gap-3 mt-1">
                        <span className="text-sm text-text-secondary">{user?.email || 'guest@example.com'}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                        <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-xs font-medium bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-800">
                            <span className="material-symbols-outlined text-[14px]">verified</span> Verified
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 flex flex-col gap-4 h-full">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-base font-bold text-text-header dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-text-secondary">badge</span>
                            Personal Information
                        </h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        <div className="relative group">
                            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5 block">Full Name</label>
                            <input className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl px-4 py-2.5 text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium" type="text" defaultValue={user?.name || "Aditi Sharma"} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="relative group">
                                <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5 block">Phone (UPI)</label>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-lg">call</span>
                                    <input className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium" type="tel" defaultValue="+91 98765 43210" />
                                </div>
                            </div>
                            <div className="relative group">
                                <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5 block">Email</label>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-lg">mail</span>
                                    <input className="w-full bg-background-light dark:bg-white/5 border border-border-color dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-text-header dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium" type="email" defaultValue={user?.email || "aditi.sharma@example.com"} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6 flex flex-col gap-4 h-full">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-base font-bold text-text-header dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">account_balance</span>
                            Financial Connections
                        </h3>
                        <button className="text-primary hover:text-primary-hover text-sm font-semibold flex items-center gap-1">
                            <span className="material-symbols-outlined text-lg">add_circle</span> Add New
                        </button>
                    </div>
                    <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-4 text-white shadow-lg relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16 blur-2xl"></div>
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined opacity-80">account_balance</span>
                                <span className="font-medium">HDFC Bank</span>
                            </div>
                            <span className="bg-green-500/20 text-green-300 text-[10px] font-bold px-2 py-0.5 rounded border border-green-500/30">ACTIVE</span>
                        </div>
                        <div className="flex justify-between items-end">
                            <div className="flex flex-col gap-0.5">
                                <span className="text-xs text-slate-400">Linked Number</span>
                                <span className="font-mono tracking-wider">•••• 4321</span>
                            </div>
                            <button className="text-xs text-red-300 hover:text-white transition-colors opacity-0 group-hover:opacity-100">Disconnect</button>
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-100 dark:bg-blue-800/50 p-2 rounded-lg text-primary">
                                <span className="material-symbols-outlined">sms</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold text-text-header dark:text-white">Spend Analysis</span>
                                <span className="text-xs text-text-secondary">Read SMS for tracking</span>
                            </div>
                        </div>
                        <div className="relative inline-block w-10 align-middle select-none">
                            <input defaultChecked className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 border-slate-300 appearance-none cursor-pointer transition-all duration-300 checked:border-primary checked:right-0 right-5 focus:ring-0" id="toggle1" name="toggle" type="checkbox" />
                            <label className="toggle-label block overflow-hidden h-5 rounded-full bg-slate-200 cursor-pointer transition-colors duration-300" htmlFor="toggle1"></label>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-6">
                <div className="flex items-center gap-2 mb-6">
                    <span className="material-symbols-outlined text-primary text-2xl">psychology</span>
                    <div>
                        <h3 className="text-base font-bold text-text-header dark:text-white">AI Coach Personality</h3>
                        <p className="text-xs text-text-secondary">How should Kuber-Saathi guide your spending habits?</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <label className="cursor-pointer relative group">
                        <input defaultChecked className="peer sr-only" name="coach_style" type="radio" />
                        <div className="p-5 rounded-xl border border-border-color dark:border-white/10 bg-background-light/50 dark:bg-white/5 peer-checked:border-primary peer-checked:ring-1 peer-checked:ring-primary peer-checked:bg-blue-50 dark:peer-checked:bg-blue-900/20 transition-all flex flex-col items-center text-center hover:border-primary/50">
                            <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center mb-3 text-emerald-500 peer-checked:text-primary transition-colors">
                                <span className="material-symbols-outlined text-2xl">spa</span>
                            </div>
                            <span className="font-bold text-text-header dark:text-white text-sm mb-1">Gentle Friend</span>
                            <span className="text-xs text-text-secondary leading-snug">Encouraging nudges. Celebrates small wins.</span>
                        </div>
                    </label>
                    <label className="cursor-pointer relative group">
                        <input className="peer sr-only" name="coach_style" type="radio" />
                        <div className="p-5 rounded-xl border border-border-color dark:border-white/10 bg-background-light/50 dark:bg-white/5 peer-checked:border-primary peer-checked:ring-1 peer-checked:ring-primary peer-checked:bg-blue-50 dark:peer-checked:bg-blue-900/20 transition-all flex flex-col items-center text-center hover:border-primary/50">
                            <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center mb-3 text-blue-500 peer-checked:text-primary transition-colors">
                                <span className="material-symbols-outlined text-2xl">balance</span>
                            </div>
                            <span className="font-bold text-text-header dark:text-white text-sm mb-1">Balanced Guide</span>
                            <span className="text-xs text-text-secondary leading-snug">Rational advice. Mix of praise and caution.</span>
                        </div>
                    </label>
                    <label className="cursor-pointer relative group">
                        <input className="peer sr-only" name="coach_style" type="radio" />
                        <div className="p-5 rounded-xl border border-border-color dark:border-white/10 bg-background-light/50 dark:bg-white/5 peer-checked:border-primary peer-checked:ring-1 peer-checked:ring-primary peer-checked:bg-blue-50 dark:peer-checked:bg-blue-900/20 transition-all flex flex-col items-center text-center hover:border-primary/50">
                            <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center mb-3 text-orange-500 peer-checked:text-primary transition-colors">
                                <span className="material-symbols-outlined text-2xl">gavel</span>
                            </div>
                            <span className="font-bold text-text-header dark:text-white text-sm mb-1">Strict Mentor</span>
                            <span className="text-xs text-text-secondary leading-snug">High accountability. Tough love on impulses.</span>
                        </div>
                    </label>
                </div>
            </div>

            <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-color dark:border-white/5 shadow-soft p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-lg text-text-secondary">
                        <span className="material-symbols-outlined">translate</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-bold text-text-header dark:text-white">Communication Language</span>
                        <span className="text-xs text-text-secondary">Language for alerts & chats</span>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <label className="cursor-pointer">
                        <input defaultChecked className="peer sr-only" name="lang" type="radio" />
                        <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-background-light dark:bg-white/5 text-text-secondary border border-border-color dark:border-white/10 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-all">English</span>
                    </label>
                    <label className="cursor-pointer">
                        <input className="peer sr-only" name="lang" type="radio" />
                        <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-background-light dark:bg-white/5 text-text-secondary border border-border-color dark:border-white/10 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-all">Hindi</span>
                    </label>
                    <label className="cursor-pointer">
                        <input className="peer sr-only" name="lang" type="radio" />
                        <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-background-light dark:bg-white/5 text-text-secondary border border-border-color dark:border-white/10 peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-all">Marathi</span>
                    </label>
                </div>
            </div>

            <div className="sticky bottom-4 z-40 flex justify-end gap-3 p-4 rounded-xl bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur border border-border-color dark:border-white/10 shadow-lg mt-2">
                <button className="px-5 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-text-header hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                    Reset
                </button>
                <button className="px-6 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all transform active:scale-95">
                    Save Changes
                </button>
            </div>
        </main>
    </div>
  );
}
