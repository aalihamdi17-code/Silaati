import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, setRecommendations, setStockAlerts, setAnalyzing } from '../store';
import { getAIRecommendations, predictLowStockAlerts } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, TrendingUp, AlertTriangle, ChevronRight, Loader2, Package, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const AIInsights: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const recommendations = useSelector((state: RootState) => state.ai.recommendations);
  const stockAlerts = useSelector((state: RootState) => state.ai.stockAlerts);
  const isAnalyzing = useSelector((state: RootState) => state.ai.isAnalyzing);
  const user = useSelector((state: RootState) => state.user.currentUser);
  const products = useSelector((state: RootState) => state.products.items);

  const fetchAIInsights = async () => {
    if (!user) return;
    dispatch(setAnalyzing(true));
    
    // Use actual products from state for better recs
    const mockOrders = [
      { id: 'o1', items: [{ id: products[0]?.id, name: products[0]?.name, quantity: 5, category: products[0]?.category, brand: products[0]?.brand }], createdAt: '2024-03-01' }
    ];
    const targetProducts = products.slice(0, 15);

    try {
      const [recs, alerts] = await Promise.all([
        getAIRecommendations(mockOrders as any, targetProducts as any),
        predictLowStockAlerts(targetProducts as any, mockOrders as any)
      ]);
      
      dispatch(setRecommendations(recs));
      dispatch(setStockAlerts(alerts));
    } finally {
      dispatch(setAnalyzing(false));
    }
  };

  useEffect(() => {
    if (recommendations.length === 0 && !isAnalyzing) {
      fetchAIInsights();
    }
  }, []);

  return (
    <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <Sparkles className="w-24 h-24 text-emerald-600" />
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-emerald-600" />
          </div>
          <h3 className="text-sm font-black text-[#064E3B] uppercase tracking-widest">{t('ai_insights')}</h3>
        </div>
        <button 
          onClick={fetchAIInsights}
          disabled={isAnalyzing}
          className="text-[10px] font-black text-emerald-600 uppercase hover:underline flex items-center gap-1"
        >
          {isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin"/> : <RefreshCw className="w-3 h-3"/>}
          {t('refresh')}
        </button>
      </div>

      <div className="space-y-6">
        {/* Low Stock AI Alerts */}
        <div className="space-y-3">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('inventory_forecast')}</p>
          <div className="space-y-2">
            {isAnalyzing ? (
              <div className="animate-pulse space-y-2">
                <div className="h-10 bg-gray-50 rounded-xl w-full"></div>
                <div className="h-10 bg-gray-50 rounded-xl w-full"></div>
              </div>
            ) : stockAlerts.length > 0 ? (
              stockAlerts.map((alert, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100 group cursor-pointer hover:bg-amber-100 transition-colors">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-gray-900 leading-tight">{alert.message}</p>
                    <p className="text-[9px] font-bold text-amber-700">إعادة الملء مقترحة خلال {alert.daysUntilOut} أيام</p>
                  </div>
                  <ChevronRight className="w-3 h-3 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))
            ) : (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-center">
                <p className="text-[10px] font-bold text-emerald-700">{t('stock_levels_optimal')}</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Product Recommendations */}
        <div className="space-y-3">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('recommended_for_you')}</p>
          <div className="grid grid-cols-1 gap-2">
            {isAnalyzing ? (
              <div className="grid grid-cols-1 gap-2 animate-pulse">
                <div className="h-16 bg-gray-50 rounded-xl w-full"></div>
                <div className="h-16 bg-gray-50 rounded-xl w-full"></div>
              </div>
            ) : recommendations.map((rec, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                key={i} 
                className="p-3 bg-white border border-gray-100 rounded-xl hover:border-emerald-200 hover:shadow-md transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="flex-1 pb-1">
                    <div className="flex justify-between items-start">
                      <p className="text-[10px] font-black text-gray-900 group-hover:text-emerald-700 transition-colors uppercase">كود المنتج: {rec.productId}</p>
                      <span className="text-[8px] font-black bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full">{Math.round(rec.confidence * 100)}% توافق</span>
                    </div>
                    <p className="text-[9px] text-gray-500 leading-tight mt-1 line-clamp-2">{rec.reason}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
