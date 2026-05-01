import React from 'react';
import { motion } from 'motion/react';
import { Phone, MapPin, Navigation, Package, CheckCircle2, ChevronRight, Truck } from 'lucide-react';
import { Order } from '../types';
import { useDispatch } from 'react-redux';
import { updateOrderStatus } from '../store';
import { cn } from '../lib/utils';
import { useTranslation } from 'react-i18next';

interface DeliveryTaskCardProps {
  order: Order;
  driverId: string;
}

export const DeliveryTaskCard: React.FC<DeliveryTaskCardProps> = ({ order, driverId }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`);
  };

  const handleOpenMap = () => {
    if (order.pickupLocation && order.deliveryLocation) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${order.pickupLocation.lat},${order.pickupLocation.lng}&destination=${order.deliveryLocation.lat},${order.deliveryLocation.lng}&travelmode=driving`;
      window.open(url, '_blank');
    }
  };

  const nextStatus = {
    'pending': 'accepted',
    'accepted': 'picked_up',
    'picked_up': 'delivered',
    'delivered': 'delivered',
    'cancelled': 'cancelled'
  };

  const statusLabel = {
    'pending': 'قبول المهمة',
    'accepted': 'تم الاستلام من المورد',
    'picked_up': 'تم التوصيل للزبون',
    'delivered': 'مكتمل',
    'cancelled': 'ملغى'
  };

  const statusColor = {
    'pending': 'bg-emerald-600',
    'accepted': 'bg-blue-600',
    'picked_up': 'bg-orange-600',
    'delivered': 'bg-gray-400',
    'cancelled': 'bg-red-600'
  };

  const handleNextStep = () => {
    const next = nextStatus[order.status as keyof typeof nextStatus] as Order['status'];
    if (next !== order.status) {
      dispatch(updateOrderStatus({ id: order.id, status: next, driverId }));
    }
  };

  // Mock distance calculation
  const distance = (Math.random() * 15 + 5).toFixed(1);
  const time = (parseFloat(distance) * 2.5).toFixed(0);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-[32px] border shadow-sm overflow-hidden transition-all",
        order.status === 'delivered' ? "bg-emerald-50 border-emerald-100" : "bg-white border-gray-100 hover:shadow-xl"
      )}
    >
      {order.status === 'delivered' && (
        <div className="bg-emerald-600 p-4 text-center">
          <div className="flex items-center justify-center gap-2 text-white">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-widest">إنجاز رائع! تم التوصيل</span>
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">رقم الطلب</span>
            <h3 className="text-lg font-black text-gray-900">{order.id}</h3>
          </div>
          <div className={cn(
            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white",
            statusColor[order.status as keyof typeof statusColor]
          )}>
            {order.status}
          </div>
        </div>

        {order.status === 'delivered' ? (
          <div className="space-y-4">
             <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-emerald-200">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">ملخص العملية</p>
                <div className="flex justify-between items-center py-2 border-b border-emerald-100">
                  <span className="text-xs font-bold text-gray-600">المورد</span>
                  <span className="text-xs font-black text-gray-900">{order.wholesalerName}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-emerald-100">
                  <span className="text-xs font-bold text-gray-600">الزبون</span>
                  <span className="text-xs font-black text-gray-900">{order.retailerName}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs font-bold text-gray-600">المستحقات</span>
                  <span className="text-sm font-black text-emerald-700">{order.shipmentCost.toLocaleString()} دج</span>
                </div>
             </div>
             <button 
               className="w-full bg-emerald-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2"
               onClick={() => {/* View History */}}
             >
               سجل المعاملات
             </button>
          </div>
        ) : (
          <>
            <div className="space-y-6 relative">
              {/* Vertical path line */}
              <div className="absolute top-8 bottom-8 right-[19px] w-0.5 bg-dashed border-r-2 border-gray-100 border-dashed"></div>

              {/* Supplier Section */}
              <div className="flex items-start gap-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100">
                  <Package className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1 text-right">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase mb-0.5">المورد (نقطة الاستلام)</p>
                  <h4 className="font-black text-gray-900">{order.wholesalerName}</h4>
                  <p className="text-xs text-gray-500">{order.wholesalerAddress}</p>
                </div>
              </div>

              {/* Customer Section */}
              <div className="flex items-start gap-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 border border-blue-100">
                  <MapPin className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 text-right">
                  <p className="text-[10px] font-bold text-blue-600 uppercase mb-0.5">الزبون (وجهة التسليم)</p>
                  <h4 className="font-black text-gray-900">{order.retailerName}</h4>
                  <p className="text-xs text-gray-500">{order.retailerAddress}</p>
                </div>
                <button 
                  onClick={() => handleCall(order.retailerPhone)}
                  className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:scale-110 transition-transform shadow-lg shadow-blue-600/20"
                >
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-50 grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-2xl p-4 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">المسافة المقدرة</p>
                <div className="flex items-center justify-center gap-2">
                  <Navigation className="w-3 h-3 text-emerald-600" />
                  <span className="text-sm font-black text-gray-900">{distance} كم</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">~ {time} دقيقة</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">قيمة التوصيل</p>
                <span className="text-sm font-black text-emerald-600">{(order.shipmentCost || 0).toLocaleString()} دج</span>
                <p className="text-[10px] text-gray-400 mt-1">الدفع عند الاستلام</p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button 
                onClick={handleOpenMap}
                className="flex-1 bg-white border-2 border-emerald-900 text-emerald-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-50 transition-colors"
              >
                <Navigation className="w-5 h-5" />
                فتح الخريطة
              </button>
              
              <button 
                onClick={handleNextStep}
                className={cn(
                  "flex-[2] text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95",
                  statusColor[order.status as keyof typeof statusColor],
                  "shadow-lg"
                )}
              >
                {order.status === 'pending' && <Truck className="w-5 h-5" />}
                {order.status === 'accepted' && <Package className="w-5 h-5" />}
                {order.status === 'picked_up' && <CheckCircle2 className="w-5 h-5" />}
                {statusLabel[order.status as keyof typeof statusLabel]}
                <ChevronRight className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
};
