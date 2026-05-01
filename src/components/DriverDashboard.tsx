import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { motion, AnimatePresence } from 'motion/react';
import { Truck, MapPin, Search, Filter, SlidersHorizontal, Package, CheckCircle2, History } from 'lucide-react';
import { DeliveryTaskCard } from './DeliveryTaskCard';

export const DriverDashboard: React.FC = () => {
  const { currentUser } = useSelector((state: RootState) => state.user);
  const { items: orders } = useSelector((state: RootState) => state.orders);
  const [activeTab, setActiveTab] = useState<'available' | 'active' | 'history'>('available');

  const availableTasks = orders.filter(o => o.status === 'pending');
  const activeDeliveries = orders.filter(o => (o.status === 'accepted' || o.status === 'picked_up') && o.driverId === currentUser?.id);
  const deliveryHistory = orders.filter(o => o.status === 'delivered' && o.driverId === currentUser?.id);

  const tabs = [
    { id: 'available', label: 'المهام المتاحة', icon: Truck, count: availableTasks.length },
    { id: 'active', label: 'قيد التنفيذ', icon: Package, count: activeDeliveries.length },
    { id: 'history', label: 'السجل', icon: History, count: deliveryHistory.length },
  ];

  return (
    <div className="space-y-8 pb-32">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-[#064E3B] tracking-tight">
            لوحة تحكم السائق
          </h1>
          <p className="text-gray-500 font-bold mt-2">
            مرحباً {currentUser?.name}، هناك {availableTasks.length} مهام توصيل متاحة لك اليوم.
          </p>
        </div>
        
        <div className="flex gap-3 bg-white p-2 rounded-[28px] border border-gray-100 shadow-sm self-start">
           {tabs.map((tab) => {
             const Icon = tab.icon;
             return (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id as any)}
                 className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                   activeTab === tab.id 
                     ? 'bg-emerald-900 text-white shadow-lg shadow-emerald-900/20' 
                     : 'text-gray-400 hover:text-gray-600'
                 }`}
               >
                 <Icon className="w-4 h-4" />
                 {tab.label}
                 {tab.count > 0 && (
                   <span className={`ml-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                     activeTab === tab.id ? 'bg-white text-emerald-900' : 'bg-gray-100 text-gray-500'
                   }`}>
                     {tab.count}
                   </span>
                 )}
               </button>
             );
           })}
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="البحث عن طريق رقم الطلب، المنطقة أو المورد..." 
            className="w-full bg-white rounded-[28px] border border-gray-100 pl-14 pr-6 py-5 font-bold text-gray-900 focus:ring-4 focus:ring-emerald-50 focus:border-emerald-200 outline-none transition-all shadow-sm"
          />
        </div>
        <div className="lg:col-span-4 flex gap-4">
          <button className="flex-1 bg-white rounded-[28px] border border-gray-100 py-5 px-6 font-black text-xs uppercase tracking-widest text-[#064E3B] flex items-center justify-center gap-2 shadow-sm hover:bg-gray-50 transition-all">
            <Filter className="w-5 h-5" />
            تصفية
          </button>
          <button className="bg-emerald-900 text-white w-16 h-16 rounded-[28px] flex items-center justify-center shadow-xl shadow-emerald-900/20 hover:scale-105 transition-transform">
            <SlidersHorizontal className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* TASK LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {activeTab === 'available' && availableTasks.map(order => (
            <DeliveryTaskCard key={order.id} order={order} driverId={currentUser?.id || ''} />
          ))}
          {activeTab === 'active' && activeDeliveries.map(order => (
            <DeliveryTaskCard key={order.id} order={order} driverId={currentUser?.id || ''} />
          ))}
          {activeTab === 'history' && deliveryHistory.map(order => (
            <div key={order.id} className="bg-gray-50 rounded-[32px] p-6 border border-gray-200 relative group">
               <div className="flex justify-between mb-4">
                 <span className="text-xs font-black text-gray-900">{order.id}</span>
                 <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 uppercase">
                   <CheckCircle2 className="w-3 h-3" />
                   تم التوصيل
                 </span>
               </div>
               <div className="space-y-4">
                 <div>
                   <p className="text-[10px] font-bold text-gray-400 uppercase">المورد</p>
                   <p className="text-sm font-black text-gray-900">{order.wholesalerName}</p>
                 </div>
                 <div>
                   <p className="text-[10px] font-bold text-gray-400 uppercase">الزبون</p>
                   <p className="text-sm font-black text-gray-900">{order.retailerName}</p>
                 </div>
               </div>
               <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                 <span className="text-xs font-bold text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</span>
                 <span className="text-sm font-black text-emerald-900">{order.shipmentCost.toLocaleString()} دج</span>
               </div>
            </div>
          ))}
        </AnimatePresence>

        {((activeTab === 'available' && availableTasks.length === 0) ||
          (activeTab === 'active' && activeDeliveries.length === 0) ||
          (activeTab === 'history' && deliveryHistory.length === 0)) && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-center bg-white rounded-[40px] border border-gray-100 border-dashed">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Truck className="w-10 h-10 text-gray-200" />
            </div>
            <h3 className="text-xl font-black text-gray-900">لا توجد مهام حالياً</h3>
            <p className="text-gray-500 font-bold mt-2">جرب البحث في مناطق أخرى أو تصفية النتائج.</p>
          </div>
        )}
      </div>
    </div>
  );
};
