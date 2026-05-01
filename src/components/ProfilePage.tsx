import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, logout, setView } from '../store';
import { motion } from 'motion/react';
import { 
  User as UserIcon, 
  Settings, 
  LogOut, 
  ShoppingBag, 
  Truck, 
  Building2, 
  MapPin, 
  Phone, 
  Calendar,
  Wallet,
  ShieldCheck,
  Package,
  History,
  Navigation,
  Clock
} from 'lucide-react';
import { cn } from '../lib/utils';

export const ProfilePage: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.currentUser);

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-12 text-center" dir="rtl">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6">
          <UserIcon className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-[#064E3B] mb-2">يرجى تسجيل الدخول</h2>
        <p className="text-gray-400 font-bold mb-8">يجب عليك تسجيل الدخول للوصول إلى ملفك الشخصي</p>
        <button 
          onClick={() => dispatch(setView('login'))}
          className="bg-[#064E3B] text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-emerald-900/20"
        >
          تسجيل الدخول
        </button>
      </div>
    );
  }

  const handleLogout = () => {
    dispatch(logout());
    dispatch(setView('dashboard'));
  };

  const getRoleLabel = () => {
    switch (user.role) {
      case 'wholesaler': return 'تاجر جملة';
      case 'retailer': return 'تاجر تجزئة';
      case 'driver': return 'سائق توصيل';
      default: return 'مستخدم';
    }
  };

  const dashboardItems = {
    wholesaler: [
      { label: 'إدارة المخزون', icon: Package, color: 'bg-blue-500' },
      { label: 'طلبات العملاء', icon: ShoppingBag, color: 'bg-purple-500' },
      { label: 'سجل المبيعات', icon: History, color: 'bg-amber-500' },
    ],
    retailer: [
      { label: 'سوق الجملة', icon: ShoppingBag, color: 'bg-emerald-500' },
      { label: 'طلباتي', icon: Package, color: 'bg-blue-500' },
      { label: 'أمان المحفظة', icon: ShieldCheck, color: 'bg-purple-500' },
    ],
    driver: [
      { label: 'مهام التوصيل', icon: Navigation, color: 'bg-emerald-500' },
      { label: 'سجل الرحلات', icon: History, color: 'bg-blue-500' },
      { label: 'حالة المركبة', icon: Truck, color: 'bg-amber-500' },
    ]
  };

  const currentDashboard = dashboardItems[user.role as keyof typeof dashboardItems] || [];

  return (
    <div className="max-w-4xl mx-auto space-y-10" dir="rtl">
      {/* Profile Header Card */}
      <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 overflow-hidden relative">
        <div className="h-40 bg-[#064E3B] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-400/10 rounded-full -translate-x-1/4 translate-y-1/4 blur-2xl"></div>
        </div>
        
        <div className="px-10 pb-10">
          <div className="relative -mt-20 flex flex-col md:flex-row items-end gap-6 mb-8">
            <div className="w-36 h-36 rounded-3xl bg-white p-2 shadow-2xl relative z-10">
              <div className="w-full h-full rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-4xl shadow-inner">
                {user.name[0]}
              </div>
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-black text-[#064E3B]">{user.name}</h1>
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                  {getRoleLabel()}
                </span>
              </div>
              <p className="text-gray-400 font-bold flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                {user.wilaya} ، الجزائر
              </p>
            </div>
            <div className="flex gap-3 mb-4">
              <button className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:bg-gray-100 hover:text-emerald-700 transition-all">
                <Settings className="w-5 h-5" />
              </button>
              <button 
                onClick={handleLogout}
                className="p-3 bg-red-50 rounded-2xl text-red-500 hover:bg-red-100 transition-all"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase">البريد الإلكتروني</p>
              <p className="font-bold text-gray-700 truncate">{user.email || 'غير متوفر'}</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase">رقم الهاتف</p>
              <p className="font-bold text-gray-700">{user.phone}</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase">رصيد المحفظة</p>
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-600" />
                <p className="text-lg font-black text-[#064E3B]">{user.walletBalance?.toLocaleString() || 0} دج</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Role Specific Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Dashboard Actions */}
        <div className="lg:col-span-2 space-y-6">
           <div className="flex items-center justify-between mb-2">
             <h3 className="text-xl font-black text-[#064E3B]">لوحة التحكم</h3>
             <span className="text-xs font-bold text-emerald-600 uppercase">خيارات سريعة</span>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {currentDashboard.map((item, idx) => (
               <motion.button
                 key={idx}
                 whileHover={{ y: -5 }}
                 className="p-8 bg-white rounded-[32px] border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col items-center text-center gap-4 group"
               >
                 <div className={cn("w-16 h-16 rounded-[24px] flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110", item.color)}>
                   <item.icon className="w-8 h-8" />
                 </div>
                 <h4 className="font-black text-[#064E3B] text-sm">{item.label}</h4>
               </motion.button>
             ))}
           </div>

           {/* Stats Section Example */}
           <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-2xl relative overflow-hidden">
             <div className="flex items-center justify-between mb-8">
               <h3 className="text-xl font-black text-[#064E3B]">النشاط الأخير</h3>
               <button className="text-xs font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full">عرض الكل</button>
             </div>
             <div className="space-y-6">
               {[1, 2, 3].map(i => (
                 <div key={i} className="flex items-center gap-4 pb-6 border-b border-gray-50 last:border-0 last:pb-0">
                   <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-emerald-600">
                     {user.role === 'retailer' ? <ShoppingBag className="w-6 h-6" /> : <Truck className="w-6 h-6" />}
                   </div>
                   <div className="flex-1">
                     <p className="font-black text-[#064E3B] text-sm">طلب رقم #SO-29384</p>
                     <p className="text-[10px] font-bold text-gray-400">تم في 23 افريل 2024 • الجزائر العاصمة</p>
                   </div>
                   <div className="text-left">
                     <p className="font-black text-emerald-600 text-sm">2,500 دج</p>
                     <p className="text-[10px] font-bold text-amber-500">قيد التوصيل</p>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-2xl">
            <h3 className="text-lg font-black text-[#064E3B] mb-6 border-b border-gray-50 pb-4">معلومات العمل</h3>
            <div className="space-y-6">
               {user.role === 'wholesaler' && (
                 <>
                   <InfoItem icon={Building2} label="اسم الشركة" value={user.businessName} />
                   <InfoItem icon={ShieldCheck} label="السجل التجاري (RC)" value={user.rc} />
                   <InfoItem icon={MapPin} label="العنوان التجاري" value={user.address} />
                 </>
               )}
               {user.role === 'retailer' && (
                 <>
                   <InfoItem icon={ShoppingBag} label="اسم المحل" value={user.shopName} />
                   <InfoItem icon={MapPin} label="البلدية" value={user.commune} />
                   <InfoItem icon={Clock} label="مواعيد التوصيل" value={user.preferredDeliveryTimes} />
                 </>
               )}
               {user.role === 'driver' && (
                 <>
                   <InfoItem icon={Truck} label="نوع المركبة" value={user.vehicleType} />
                   <InfoItem icon={ShieldCheck} label="رقم اللوحة" value={user.licensePlate} />
                   <div className="p-4 bg-emerald-50 rounded-2xl flex items-center gap-4">
                     <History className="w-6 h-6 text-emerald-600" />
                     <div>
                       <p className="text-xs font-black text-emerald-900">إجمالي التوصيلات</p>
                       <p className="text-lg font-black text-emerald-600">142</p>
                     </div>
                   </div>
                 </>
               )}
            </div>
          </div>

          {/* Quick Support Card */}
          <div className="bg-[#064E3B] p-8 rounded-[40px] text-white shadow-2xl relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-lg font-black mb-2">تحتاج مساعدة؟</h3>
              <p className="text-emerald-100 text-xs font-bold mb-6">فريق دعم سيلاتي متواجد لخدمتكم 24/7</p>
              <button className="w-full bg-white text-[#064E3B] py-4 rounded-2xl font-black shadow-lg">اتصل بنا</button>
            </div>
            <Phone className="absolute -bottom-4 -right-4 w-32 h-32 text-emerald-400 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-500" />
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon: Icon, label, value }: { icon: any, label: string, value?: string }) => (
  <div className="flex gap-4">
    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-tight">{label}</p>
      <p className="text-sm font-bold text-gray-900">{value || 'غير موضح'}</p>
    </div>
  </div>
);
