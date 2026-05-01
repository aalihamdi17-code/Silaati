import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setView } from '../store';
import { motion } from 'motion/react';
import { CheckCircle2, ChevronRight, Camera, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';

export const WelcomeFlow: React.FC = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logo, setLogo] = useState<string | null>(null);

  // Load logo from localStorage on mount
  useEffect(() => {
    const savedLogo = localStorage.getItem('silaati_app_logo');
    if (savedLogo) {
      setLogo(savedLogo);
    }
  }, []);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLogo(base64String);
        localStorage.setItem('silaati_app_logo', base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const LangSwitcher = () => (
    <div className="flex gap-2 justify-center mb-8">
      {['ar', 'dz', 'fr', 'en'].map((l) => (
        <button
          key={l}
          onClick={() => i18n.changeLanguage(l)}
          className={cn(
            "px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all",
            i18n.language === l ? "bg-[#064E3B] text-white shadow-lg" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-linear-to-b from-white to-emerald-50/50 flex items-center justify-center p-4 font-sans" dir="rtl">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-[48px] shadow-[0_32px_64px_-16px_rgba(6,78,59,0.08)] border border-white overflow-hidden relative min-h-[700px] flex flex-col">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 flex flex-col p-10 text-center"
        >
          {/* Logo Upload Area with Glow */}
          <div className="mt-6 mb-4 flex flex-col items-center">
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleLogoUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "w-44 h-44 rounded-[40px] border-2 transition-all flex flex-col items-center justify-center gap-3 overflow-hidden group relative shadow-2xl shadow-emerald-900/5",
                logo 
                  ? "border-emerald-500 bg-white" 
                  : "border-emerald-100 bg-emerald-50/20 hover:border-[#D4AF37] hover:shadow-[#D4AF37]/10"
              )}
            >
              <div className="absolute inset-0 bg-emerald-500/5 blur-2xl rounded-full scale-75 group-hover:scale-100 transition-transform" />
              {logo ? (
                <>
                  <img src={logo} alt="App Logo" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-emerald-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-8 h-8 text-white" />
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-white border border-emerald-50 shadow-sm flex items-center justify-center text-[#D4AF37] group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-7 h-7" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-[#064E3B] opacity-60">رفع الشعار</p>
                  </div>
                </>
              )}
            </button>
            <p className="mt-3 text-[10px] font-black text-[#064E3B] bg-emerald-100/50 px-4 py-1.5 rounded-full border border-emerald-100/50">
              اضغط هنا لرفع شعار تطبيقك الخاص
            </p>
          </div>

          <h1 className="text-4xl font-black text-[#064E3B] mb-2 tracking-tight">مرحباً بك!</h1>
          <p className="text-gray-400 font-bold text-[13px] mb-8 leading-relaxed max-w-[280px] mx-auto">
            {t('silaati_mission') || 'أكبر منصة تجارة جملة رقمية في الجزائر لربط تجار الجملة بالتجزئة.'}
          </p>

          <LangSwitcher />

          {/* Modern Glassmorphism Features */}
          <div className="space-y-3 mb-8">
            {[
              { id: 'fast', label: 'سريع وسهل', desc: 'توصيل الطلبات في أسرع وقت', icon: CheckCircle2, color: 'emerald' },
              { id: 'trusted', label: 'موثوق وآمن', desc: 'جميع التجار مسجلون بسجل تجاري', icon: CheckCircle2, color: 'gold' },
            ].map(feature => (
              <div key={feature.id} className="group flex items-center gap-4 bg-white/40 backdrop-blur-md p-4 rounded-[32px] border border-white shadow-sm hover:shadow-md hover:bg-white/60 transition-all">
                <div className={cn(
                  "w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                  feature.id === 'fast' ? "bg-emerald-600 text-white shadow-emerald-600/20" : "bg-[#D4AF37] text-white shadow-[#D4AF37]/20"
                )}>
                  <feature.icon className="w-5 h-5" />
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-[#064E3B]">{feature.label}</p>
                  <p className="text-[9px] font-bold text-gray-400">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto space-y-4">
            <button 
              onClick={() => dispatch(setView('login'))}
              className="w-full h-16 bg-linear-to-r from-[#064E3B] to-[#0D6B53] text-white rounded-full font-black shadow-[0_20px_40px_-10px_rgba(6,78,59,0.3)] flex items-center justify-center gap-3 hover:translate-y-[-2px] active:translate-y-[1px] transition-all text-lg"
            >
              تسجيل الدخول
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            
            <button 
              onClick={() => dispatch(setView('register'))}
              className="text-[#064E3B] font-black text-sm hover:text-emerald-700 transition-colors py-2"
            >
              إنشاء حساب جديد
            </button>
          </div>

          <p className="mt-8 text-[9px] text-gray-300 max-w-[200px] mx-auto font-bold leading-relaxed uppercase tracking-widest">
            باستخدامك للتطبيق أنت توافق على الشروط
          </p>
        </motion.div>
      </div>
    </div>
  );
};
