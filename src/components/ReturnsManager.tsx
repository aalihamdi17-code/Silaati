import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, ImageIcon, CheckCircle2, XCircle, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { categorizeDamagedGoods } from '../services/geminiService';

const SAMPLE_DAMAGED_IMAGES = [
  { 
    id: 'd1', 
    name: 'Crushed Beverage Cans', 
    url: 'https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=400&q=80',
    desc: 'Cans crushed during transport'
  },
  { 
    id: 'd2', 
    name: 'Leaking Detergent', 
    url: 'https://images.unsplash.com/photo-1563172891-031f0e21950a?w=400&q=80',
    desc: 'Soap bottle leaking from cap'
  },
  { 
    id: 'd3', 
    name: 'Expired Biscuits', 
    url: 'https://images.unsplash.com/photo-1558961776-6f591f1ce6c3?w=400&q=80',
    desc: 'Found expired items in the latest batch'
  }
];

export const ReturnsManager: React.FC = () => {
  const { t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ category: string; description: string; creditRecommendation: number } | null>(null);

  const handleAnalyze = async (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setIsAnalyzing(true);
    setResult(null);

    try {
      // In a real browser, we'd fetch the image data and convert to base64
      // For this demo, I'll simulate a slight delay and then show the AI logic
      // Note: In a production app, the frontend would handle the file upload to base64
      
      // Simulate base64 conversion (placeholder for demo)
      const mockBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";
      
      const analysis = await categorizeDamagedGoods(mockBase64);
      setResult(analysis);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-8 border-b border-gray-50 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-[#064E3B] font-display uppercase tracking-widest">{t('returns_automation')}</h2>
          <p className="text-gray-500 text-sm mt-1">{t('ai_powered_damage_analysis')}</p>
        </div>
        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-emerald-600" />
        </div>
      </div>

      <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Step 1: Upload / Select Image */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-emerald-900 text-white rounded-full flex items-center justify-center text-[10px] font-black">1</div>
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">{t('select_damaged_sample')}</h3>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {SAMPLE_DAMAGED_IMAGES.map((img) => (
              <button 
                key={img.id}
                onClick={() => handleAnalyze(img.url)}
                className={`group relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${selectedImage === img.url ? 'border-emerald-500 ring-4 ring-emerald-50' : 'border-transparent hover:border-gray-200'}`}
              >
                {img.url ? (
                  <img src={img.url} alt={img.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                ) : (
                  <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-gray-200" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/20 group-hover:opacity-0 transition-opacity"></div>
              </button>
            ))}
          </div>

          <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center group hover:border-emerald-300 hover:bg-emerald-50 transition-all cursor-pointer">
             <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-white">
                <Upload className="w-6 h-6 text-gray-400 group-hover:text-emerald-600" />
             </div>
             <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{t('upload_photo')}</p>
             <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB</p>
          </div>
        </div>

        {/* Step 2: AI Analysis */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-emerald-900 text-white rounded-full flex items-center justify-center text-[10px] font-black">2</div>
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">{t('ai_analysis_report')}</h3>
          </div>

          <div className="min-h-[200px] border border-gray-100 rounded-2xl p-8 bg-gray-50/50 flex flex-col items-center justify-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4 text-center"
                >
                  <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                  <div>
                    <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Scanning Image...</p>
                    <p className="text-xs text-gray-500 mt-1">Gemini Pro is identifying damage patterns</p>
                  </div>
                </motion.div>
              ) : result ? (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full space-y-6"
                >
                  <div className="flex items-center gap-4 p-4 bg-white border border-emerald-100 rounded-xl shadow-sm">
                    <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{t('damage_category')}</p>
                      <p className="text-lg font-black text-gray-900">{result.category}</p>
                    </div>
                  </div>

                  <div className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{t('ai_description')}</p>
                    <p className="text-sm text-gray-700 leading-relaxed italic">"{result.description}"</p>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-emerald-900 text-white rounded-xl shadow-xl shadow-emerald-900/20">
                     <div>
                       <p className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">{t('suggested_credit')}</p>
                       <p className="text-2xl font-black">{result.creditRecommendation}%</p>
                     </div>
                     <button className="px-6 py-2 bg-emerald-700 hover:bg-emerald-600 rounded-full text-xs font-black uppercase transition-colors">
                       {t('issue_refund')}
                     </button>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Awaiting Analysis</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
