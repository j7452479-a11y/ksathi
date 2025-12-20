import React, { useState } from 'react';
import { useUser } from '../hooks/useUser';
import { ArrowLeft, TrendingUp, Plus, Info, Sparkles, Shield, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Investments() {
  const { state } = useUser();
  const { data } = state;
  const [activeTab, setActiveTab] = useState('all');

  if (!data) return <div className="p-8 text-center text-text-secondary">Loading investments...</div>;

  const assets = data.assets || [];
  
  // Calculate totals
  const digitalGold = assets.filter(a => a.asset_type === 'digital_gold');
  const liquidFunds = assets.filter(a => a.asset_type === 'liquid_fund');
  
  const totalGoldGrams = digitalGold.reduce((sum, a) => sum + (a.quantity || 0), 0);
  const goldValue = digitalGold.reduce((sum, a) => sum + (a.current_value || 0), 0);
  const liquidValue = liquidFunds.reduce((sum, a) => sum + (a.current_value || 0), 0);
  
  const totalValue = goldValue + liquidValue;
  const totalInvested = assets.reduce((sum, a) => sum + (a.purchase_price || 0), 0);
  const totalGrowth = totalValue - totalInvested;
  const growthPercent = totalInvested > 0 ? ((totalGrowth / totalInvested) * 100).toFixed(2) : 0;

  const filteredAssets = activeTab === 'all' 
    ? assets 
    : assets.filter(a => a.asset_type === activeTab);

  // Calculate DDSB (Days of Designated Savings Buffer) - reused logic from Dashboard
  const ddsb = Math.floor((data.liquidSavings - data.shortTermDebt) / Math.max(1, data.avgDailyEssential));
  const canInvestInLiquidFund = ddsb >= 15;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col gap-6 px-4 py-6 font-display text-text-main dark:text-gray-300">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-600 via-orange-600 to-red-600 pt-8 pb-8 px-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-4 mb-6">
          <Link to="/">
            <div className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 transition-colors flex items-center justify-center cursor-pointer">
              <ArrowLeft className="w-5 h-5 text-white" />
            </div>
          </Link>
          <div>
            <h1 className="text-white text-2xl font-bold">Investments 💰</h1>
            <p className="text-orange-100 text-sm">Aapki micro-savings</p>
          </div>
        </div>

        {/* Total Portfolio */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 relative z-10">
          <p className="text-orange-100 text-sm mb-2 font-medium">Total Portfolio Value</p>
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-white text-4xl font-bold tracking-tight">
              ₹{totalValue.toLocaleString()}
            </span>
            {totalGrowth > 0 && (
              <div className="flex items-center gap-1 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                <TrendingUp className="w-4 h-4 text-emerald-300" />
                <span className="text-emerald-300 font-bold text-sm">
                  +{growthPercent}%
                </span>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm border-t border-white/10 pt-4">
            <div>
              <p className="text-orange-200 mb-1">Invested</p>
              <p className="text-white font-bold text-lg">₹{totalInvested.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-orange-200 mb-1">Returns</p>
              <p className={`font-bold text-lg ${totalGrowth >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                {totalGrowth >= 0 ? '+' : ''}₹{totalGrowth.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-400/20 rounded-full -translate-y-32 translate-x-16 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-red-500/20 rounded-full translate-y-24 -translate-x-12 blur-2xl"></div>
      </div>

      {/* Investment Strategy Info */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-5 border border-blue-100/50 dark:border-blue-500/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-800/40 flex items-center justify-center shrink-0">
              <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-bold text-blue-800 dark:text-blue-200 mb-1">Smart Strategy</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300 mb-1 leading-relaxed">
                • <strong>DDSB &lt; 15 days:</strong> Focus on Digital Gold (safe + liquid)
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                • <strong>DDSB ≥ 15 days:</strong> Consider Liquid Funds for better returns! 🎉
              </p>
              {canInvestInLiquidFund && (
                <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300 px-3 py-1.5 rounded-full w-fit">
                  <Sparkles className="w-3.5 h-3.5" />
                  You qualify for Liquid Funds!
                </div>
              )}
            </div>
          </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-col gap-4">
        <div className="p-1 bg-gray-100 dark:bg-white/5 rounded-xl flex gap-1">
           {['all', 'digital_gold', 'liquid_fund'].map(tab => (
               <button
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === tab 
                        ? 'bg-white dark:bg-gray-800 text-primary shadow-sm' 
                        : 'text-text-secondary hover:text-text-main'
                 }`}
               >
                 {tab === 'all' ? 'All' : tab === 'digital_gold' ? 'Gold' : 'Liquid'} 
                 <span className="ml-1.5 opacity-60 text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded-full">
                    {tab === 'all' ? assets.length : assets.filter(a => a.asset_type === tab).length}
                 </span>
               </button>
           ))}
        </div>

        {/* Tab Content: Assets List */}
        <div className="grid gap-3">
            {filteredAssets.length === 0 ? (
                <div className="text-center py-10 text-text-secondary">
                    <p>No investment assets found in this category.</p>
                </div>
            ) : (
                filteredAssets.map(asset => (
                    <div key={asset.id} className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl border border-border-color dark:border-white/5 shadow-sm flex justify-between items-center group hover:border-primary/30 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${asset.asset_type === 'digital_gold' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                                {asset.asset_type === 'digital_gold' ? '🪙' : '💧'}
                            </div>
                            <div>
                                <h4 className="font-bold text-text-header dark:text-white capitalize">
                                    {asset.asset_type.replace('_', ' ')}
                                </h4>
                                <p className="text-xs text-text-secondary">
                                    {new Date(asset.created_date).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-text-header dark:text-white">₹{asset.current_value.toLocaleString()}</p>
                            <p className={`text-xs font-semibold ${
                                asset.current_value >= asset.purchase_price ? 'text-emerald-500' : 'text-red-500'
                            }`}>
                                {((asset.current_value - asset.purchase_price) / asset.purchase_price * 100).toFixed(1)}%
                            </p>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
        <div className="bg-amber-50 dark:bg-amber-900/10 rounded-2xl p-5 border border-amber-100 dark:border-amber-500/20">
            <div className="flex items-start gap-3">
              <div className="text-3xl">💰</div>
              <div>
                <h4 className="font-bold text-amber-900 dark:text-amber-100">Digital Gold</h4>
                <p className="text-sm text-amber-800 dark:text-amber-200/80 mt-1 leading-relaxed">
                  You own <span className="font-bold">{totalGoldGrams.toFixed(3)}g</span> of 24K gold. 
                  It grows automatically with your round-ups!
                </p>
              </div>
            </div>
        </div>

        {liquidFunds.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-900/10 rounded-2xl p-5 border border-blue-100 dark:border-blue-500/20">
              <div className="flex items-start gap-3">
                <div className="text-3xl">💧</div>
                <div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-100">Liquid Funds</h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200/80 mt-1 leading-relaxed">
                    Safe alternatives to savings accounts with better returns. 
                    Withdraw anytime instantly!
                  </p>
                </div>
              </div>
            </div>
        )}
      </div>

      {/* Privacy Notice */}
      <div className="mt-4 mb-8">
        <div className="bg-gray-100 dark:bg-white/5 rounded-xl p-3 text-center border border-transparent dark:border-white/5">
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center justify-center gap-2">
             Sab data encrypted hai. Aapki safety hamari priority! 🔒
          </p>
        </div>
      </div>
    </div>
  );
}
