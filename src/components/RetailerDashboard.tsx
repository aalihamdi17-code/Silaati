import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { motion } from 'motion/react';
import { CreditCard, Wallet, Scan, RefreshCw, HandHelping, TrendingUp, Package, Clock, Sparkles } from 'lucide-react';
import { AIInsights } from './AIInsights';

export const RetailerDashboard: React.FC = () => {
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.user.currentUser);

  if (!user) return null;

  const creditPercentage = (user.usedCredit / user.creditLimit) * 100;

  const quickActions = [
    { icon: Scan, label: t('barcode_scan'), color: 'bg-blue-50 text-blue-600' },
    { icon: RefreshCw, label: t('quick_reorder'), color: 'bg-emerald-50 text-emerald-600' },
    { icon: HandHelping, label: t('debt_repayment'), color: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            {t('dashboard')}, <span className="text-emerald-700">{user.name}</span>
          </h1>
          <p className="text-gray-500 text-sm">Manage your inventory and credit lines</p>
        </div>
        <div className="flex gap-2">
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             <span className="text-[10px] font-black uppercase text-emerald-700 tracking-widest">AI Status: Optimized</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Credit Gauge Section */}
        <div className="lg:col-span-1 bg-white rounded-2xl p-8 border border-gray-100 shadow-sm flex flex-col items-center">
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8">{t('credit_limit')}</h3>
          
          <div className="relative flex items-center justify-center">
            {/* SVG Progress Circle with Gradient */}
            <svg className="w-48 h-48 transform -rotate-90">
              <defs>
                <linearGradient id="creditGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981" /> {/* Emerald 500 */}
                  <stop offset="100%" stopColor="#F59E0B" /> {/* Amber 500 */}
                </linearGradient>
              </defs>
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="14"
                fill="transparent"
                className="text-gray-100"
              />
              <motion.circle
                cx="96"
                cy="96"
                r="88"
                stroke="url(#creditGradient)"
                strokeWidth="14"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={552.9}
                initial={{ strokeDashoffset: 552.9 }}
                animate={{ strokeDashoffset: 552.9 - (552.9 * creditPercentage) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-black text-gray-900 leading-none">{creditPercentage.toFixed(0)}%</span>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{t('used_credit')}</span>
            </div>
          </div>

          <div className="mt-8 w-full space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-gray-500 font-bold uppercase">{t('used_credit')}</p>
                <p className="text-lg font-bold text-gray-900">{(user.usedCredit || 0).toLocaleString()} <span className="text-xs">DZD</span></p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-500 font-bold uppercase">{t('credit_limit')}</p>
                <p className="text-lg font-bold text-gray-900">{(user.creditLimit || 0).toLocaleString()} <span className="text-xs">DZD</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats and AI Insights Area */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
           {/* Main Stats (Left 2/3 on MD) */}
           <div className="md:col-span-2 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-emerald-900 text-white rounded-2xl p-6 shadow-lg shadow-emerald-900/20 relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 w-32 h-32 bg-emerald-800 rounded-full opacity-50 group-hover:scale-110 transition-transform"></div>
                  <Wallet className="w-8 h-8 text-emerald-300 mb-4" />
                  <p className="text-emerald-100/70 text-xs font-black uppercase tracking-wider">{t('wallet_balance')}</p>
                  <h2 className="text-3xl font-black mt-1">
                    {(user.walletBalance || 0).toLocaleString()} <span className="text-sm">DZD</span>
                  </h2>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-amber-600" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-gray-400 text-xs font-bold uppercase">Monthly Savings</p>
                    <h2 className="text-3xl font-black text-gray-900 mt-1">12,450 <span className="text-sm">DZD</span></h2>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-black text-[#064E3B] mb-6 px-2 uppercase tracking-widest">Quick Access</h3>
                <div className="grid grid-cols-3 gap-4">
                  {quickActions.map((action, i) => (
                    <button key={i} className="flex flex-col items-center gap-3 group animate-in slide-in-from-bottom-2 fade-in">
                      <div className={`w-16 h-16 rounded-2xl ${action.color} flex items-center justify-center group-hover:scale-105 transition-transform shadow-sm`}>
                        <action.icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] md:text-xs font-bold text-gray-600 text-center">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6 text-amber-700" />
                </div>
                <div className="flex-1">
                  <p className="text-amber-900 font-bold text-sm">Credit Payment Due</p>
                  <p className="text-amber-800/70 text-xs">Your next credit installment is due in 5 days.</p>
                </div>
              </div>
           </div>

           {/* AI Column (Right 1/3 on MD) */}
           <div className="md:col-span-1">
              <AIInsights />
           </div>
        </div>
      </div>
    </div>
  );
};
