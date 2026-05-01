import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, setUser, setView } from '../store';
import { motion } from 'motion/react';
import { Phone, Lock, ArrowLeft, LogIn, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const registeredUsers = useSelector((state: RootState) => state.user.registeredUsers);
  
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const user = registeredUsers.find(u => u.phone === phone);
    
    if (user) {
      dispatch(setUser(user));
      dispatch(setView('dashboard'));
    } else {
      setError('عذراً، هذا الرقم غير مسجل لدينا. يرجى التحقق من الرقم أو التسجيل كحساب جديد.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-[40px] shadow-2xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-[#064E3B] p-10 text-white text-center relative">
          <h1 className="text-3xl font-black mb-2">مرحباً بك مجدداً</h1>
          <p className="text-emerald-100/70 font-bold">سجل دخولك لمتابعة أعمالك</p>
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
        </div>

        <div className="p-8 md:p-10">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase pr-2">رقم الهاتف المسجل</label>
              <div className="relative">
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-600" />
                <input 
                  required
                  type="tel"
                  placeholder="05 / 06 / 07 ..."
                  className="w-full pr-12 pl-4 py-5 bg-gray-50 border border-gray-100 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 outline-none font-bold text-lg"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-bold flex items-start gap-3 border border-red-100"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full bg-[#064E3B] text-white py-5 rounded-3xl font-black text-lg shadow-2xl shadow-emerald-900/30 hover:bg-[#053f30] transition-all flex items-center justify-center gap-3"
            >
              <LogIn className="w-5 h-5" />
              تسجيل الدخول
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-50 text-center">
            <p className="text-gray-400 font-bold mb-4">ليس لديك حساب؟</p>
            <button
              onClick={() => dispatch(setView('register'))}
              className="text-[#064E3B] font-black hover:underline"
            >
              أنشئ حساباً جديداً الآن
            </button>
          </div>
        </div>
      </div>

      <button 
        onClick={() => dispatch(setView('dashboard'))}
        className="mt-8 flex items-center gap-2 text-gray-400 font-bold hover:text-emerald-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 rotate-180" />
        تصفح السوق كضيف
      </button>
    </div>
  );
};
