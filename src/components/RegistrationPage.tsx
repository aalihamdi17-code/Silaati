import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { registerUser, setUser, setView } from '../store';
import { User } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Store, 
  Truck, 
  CheckCircle2, 
  Phone, 
  MapPin, 
  User as UserIcon,
  ShoppingBag,
  Clock,
  Navigation
} from 'lucide-react';
import { cn } from '../lib/utils';

type Role = 'wholesaler' | 'retailer' | 'driver';

export const RegistrationPage: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [role, setRole] = useState<Role>('retailer');
  const [step, setStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    wilaya: 'Alger',
    // Wholesaler
    businessName: '',
    rc: '',
    categories: [] as string[],
    // Retailer
    shopName: '',
    commune: '',
    deliveryTimes: '',
    // Driver
    vehicleType: '',
    licensePlate: '',
  });

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newUser: User = {
      id: `u_${Date.now()}`,
      name: role === 'driver' ? formData.name : (formData.businessName || formData.shopName || formData.name),
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      wilaya: formData.wilaya,
      role: role,
      // Spread role specific fields
      ...(role === 'wholesaler' && {
        businessName: formData.businessName,
        rc: formData.rc,
        productCategories: formData.categories,
      }),
      ...(role === 'retailer' && {
        shopName: formData.shopName,
        commune: formData.commune,
        preferredDeliveryTimes: formData.deliveryTimes,
      }),
      ...(role === 'driver' && {
        vehicleType: formData.vehicleType,
        licensePlate: formData.licensePlate,
      }),
    };

    dispatch(registerUser(newUser));
    setIsSuccess(true);
    
    setTimeout(() => {
      dispatch(setUser(newUser));
      dispatch(setView('dashboard'));
    }, 2000);
  };

  const roles = [
    { id: 'wholesaler', label: 'تاجر جملة', icon: Building2, color: 'bg-emerald-600' },
    { id: 'retailer', label: 'تاجر تجزئة', icon: Store, color: 'bg-emerald-500' },
    { id: 'driver', label: 'سائق توصيل', icon: Truck, color: 'bg-emerald-400' },
  ];

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6" dir="rtl">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full mb-6">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-black text-[#064E3B] mb-2">تم التسجيل بنجاح!</h2>
          <p className="text-gray-500 font-bold">جاري تحويلك إلى لوحة التحكم...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6" dir="rtl">
      <div className="w-full max-w-2xl bg-white rounded-[40px] shadow-2xl border border-gray-100 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-[#064E3B] p-10 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl font-black mb-2">انضم إلى سيلاتي</h1>
            <p className="text-emerald-100 font-medium">أكبر منصة لتجارة الجملة في الجزائر</p>
          </div>
          <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/20 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        </div>

        {/* Content */}
        <div className="p-8 md:p-12">
          {/* Role Selector */}
          {step === 1 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="text-center">
                <h3 className="text-xl font-black text-[#064E3B] mb-2">اختر نوع الحساب</h3>
                <p className="text-gray-400 text-sm">حدد دورك في المنصة للبدء</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id as Role)}
                    className={cn(
                      "p-6 rounded-3xl border-2 transition-all flex flex-col items-center text-center gap-4 group",
                      role === r.id 
                      ? "border-[#064E3B] bg-emerald-50 scale-105" 
                      : "border-gray-50 bg-white hover:border-emerald-200"
                    )}
                  >
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110",
                      r.color
                    )}>
                      <r.icon className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="font-black text-[#064E3B]">{r.label}</h4>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full bg-[#064E3B] text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-emerald-900/20 hover:bg-[#053f30] transition-all"
              >
                المتابعة للخطوة التالية
              </button>
            </motion.div>
          )}

          {/* Form */}
          {step === 2 && (
            <motion.form 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleRegister}
              className="space-y-6"
            >
              <div className="flex items-center justify-between mb-8">
                <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-gray-400 hover:text-[#064E3B] font-bold flex items-center gap-2"
                >
                  الرجوع للخلف
                </button>
                <div className="text-left">
                  <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                    {roles.find(r => r.id === role)?.label}
                  </span>
                </div>
              </div>

              {/* COMMON FIELDS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase pr-2">الاسم الكامل</label>
                  <div className="relative">
                    <UserIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                    <input 
                      required
                      type="text"
                      className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 outline-none font-bold"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 uppercase pr-2">رقم الهاتف</label>
                  <div className="relative">
                    <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                    <input 
                      required
                      type="tel"
                      className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 outline-none font-bold"
                      placeholder="05 / 06 / 07 ..."
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* ROLE SPECIFIC FIELDS */}
              {role === 'wholesaler' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase pr-2">اسم المؤسسة / الشركة</label>
                    <div className="relative">
                      <Building2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                      <input 
                        required
                        className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={formData.businessName}
                        onChange={e => setFormData({...formData, businessName: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase pr-2">رقم السجل التجاري (R.C)</label>
                      <input 
                        required
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={formData.rc}
                        onChange={e => setFormData({...formData, rc: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase pr-2">أصناف المنتجات</label>
                      <input 
                        placeholder="مواد غذائية، تنظيف..."
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {role === 'retailer' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase pr-2">اسم المحل</label>
                    <div className="relative">
                      <ShoppingBag className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                      <input 
                        required
                        className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={formData.shopName}
                        onChange={e => setFormData({...formData, shopName: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase pr-2">البلدية</label>
                      <input 
                        required
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={formData.commune}
                        onChange={e => setFormData({...formData, commune: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase pr-2">وقت التوصيل المفضل</label>
                      <div className="relative">
                        <Clock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                        <input 
                          className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                          placeholder="صباحاً، مساءً..."
                          value={formData.deliveryTimes}
                          onChange={e => setFormData({...formData, deliveryTimes: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {role === 'driver' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase pr-2">نوع المركبة</label>
                      <select 
                        value={formData.vehicleType}
                        onChange={e => setFormData({...formData, vehicleType: e.target.value})}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                      >
                        <option value="Van">Van / ڨون</option>
                        <option value="Truck">Truck / شاحنة</option>
                        <option value="SmallCar">Commercial / نفعية</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase pr-2">رقم اللوحة</label>
                      <input 
                        required
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        placeholder="00000 000 00"
                        value={formData.licensePlate}
                        onChange={e => setFormData({...formData, licensePlate: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-2xl flex items-center gap-4">
                     <Navigation className="w-6 h-6 text-emerald-600" />
                     <div>
                       <p className="text-xs font-black text-emerald-900">الموقع الحالي (GPS)</p>
                       <p className="text-[10px] font-bold text-emerald-600 uppercase">سيتم تتبع موقعك لتسهيل عمليات التوصيل</p>
                     </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 uppercase pr-2">العنوان الكامل</label>
                <div className="relative">
                  <MapPin className="absolute right-4 top-10 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                  <textarea 
                    required
                    className="w-full pr-12 pl-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold min-h-[100px]"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#064E3B] text-white py-5 rounded-3xl font-black text-lg shadow-2xl shadow-emerald-900/30 hover:bg-[#053f30] hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                إتمام عملية التسجيل
              </button>
            </motion.form>
          )}
        </div>
      </div>
    </div>
  );
};
