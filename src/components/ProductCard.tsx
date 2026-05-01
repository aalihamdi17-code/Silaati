import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { addToCart, setSelectedProduct, toggleCart, updateProductImage, deleteProduct } from '../store';
import { Product, User } from '../types';
import { Plus, Package, ImageIcon, Camera, Star, Edit, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

interface ProductCardProps {
  product: Product;
  mode?: 'buy' | 'manage';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, mode }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.currentUser);
  const [imageError, setImageError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isWholesaler = user?.role === 'wholesaler';
  const isRetailer = user?.role === 'retailer';
  const isOwner = user?.id === product.wholesalerId;
  
  // Decide mode based on user role and ownership
  const activeMode = mode || (isWholesaler && isOwner ? 'manage' : 'buy');

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isRetailer) return;
    dispatch(addToCart(product));
    dispatch(toggleCart());
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      dispatch(deleteProduct(product.id));
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(setSelectedProduct(product.id));
    // Implementation for edit could open the same detail modal but with edit fields
  };

  const handleShowDetail = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Opening detail for:', product.name);
    dispatch(setSelectedProduct(product.id));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        dispatch(updateProductImage({ id: product.id, imageUrl: base64String }));
        setImageError(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const getStockColor = () => {
    switch (product.stockStatus) {
      case 'in_stock': return 'bg-emerald-500';
      case 'low_stock': return 'bg-amber-500';
      case 'out_of_stock': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const totalPrice = (product.unitPrice || 0) * (1 + (product.taxRate || 0));

  return (
    <motion.div 
      layout
      role="button"
      tabIndex={0}
      whileHover={{ scale: 1.05, y: -8, shadow: "0 25px 50px -12px rgba(6, 78, 59, 0.15)" }}
      whileTap={{ scale: 0.95 }}
      onClick={activeMode === 'buy' ? handleAddToCart : handleShowDetail}
      style={{ cursor: 'pointer', pointerEvents: 'auto' }}
      className="bg-white rounded-3xl border border-emerald-50/50 overflow-hidden shadow-sm hover:shadow-2xl transition-all group flex flex-col h-full relative"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-50/50 p-6 flex items-center justify-center pointer-events-none">
        {product.imageUrl && !imageError ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            onError={() => setImageError(true)}
            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 ease-out"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-emerald-100 p-8 grayscale opacity-40">
             <div className="w-16 h-16 mb-2 flex items-center justify-center font-black text-2xl">S</div>
             <ImageIcon className="w-6 h-6" />
          </div>
        )}

        {/* Action Buttons Overlay */}
        <div className="absolute top-4 inset-x-4 flex justify-between z-20 pointer-events-auto">
          <div className="flex gap-2">
            <button
              onClick={handleShowDetail}
              className="bg-white/95 backdrop-blur-md p-2.5 rounded-full shadow-lg text-[#064E3B] border border-emerald-100 hover:bg-[#064E3B] hover:text-white transition-all"
              title="التفاصيل"
            >
              <Package className="w-4 h-4" />
            </button>
            {activeMode === 'manage' && (
              <button
                onClick={handleEdit}
                className="bg-white/95 backdrop-blur-md p-2.5 rounded-full shadow-lg text-blue-600 border border-blue-100 hover:bg-blue-600 hover:text-white transition-all"
                title="تعديل"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <div className="flex gap-2">
            {activeMode === 'manage' ? (
              <button
                onClick={handleDelete}
                className="bg-white/95 backdrop-blur-md p-2.5 rounded-full shadow-lg text-red-600 border border-red-100 hover:bg-red-600 hover:text-white transition-all"
                title="حذف"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={triggerFileInput}
                  className="bg-white/95 backdrop-blur-md p-2.5 rounded-full shadow-lg text-[#064E3B] border border-emerald-100 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-[#064E3B] hover:text-white"
                  title="تغيير الصورة"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
              </>
            )}
          </div>
        </div>

        <div className="absolute top-16 left-4 flex flex-col gap-2">
          <span className="bg-white/95 backdrop-blur-md text-[9px] font-black px-2 py-1 rounded-full shadow-sm text-[#064E3B] uppercase tracking-tight">
            {product.brand}
          </span>
          {product.moq > 1 && (
            <span className="bg-[#064E3B] text-white text-[9px] font-black px-2 py-1 rounded-full shadow-sm">
              MOQ: {product.moq}
            </span>
          )}
        </div>

        {/* PLUS ICON VIRTUAL CUE */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#064E3B] rounded-full flex items-center justify-center text-white shadow-2xl opacity-0 group-hover:opacity-100 transition-all scale-50 group-hover:scale-100 z-10">
          <Plus className="w-8 h-8" />
        </div>
        
        <div className="absolute inset-x-0 bottom-0 p-3 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 z-30">
           {isRetailer ? (
             <button 
               onClick={handleAddToCart}
               className="w-full bg-[#064E3B] text-white py-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 hover:bg-[#085a44] active:scale-95 transition-all pointer-events-auto"
             >
               <Plus className="w-4 h-4" />
               أضف للسلة
             </button>
           ) : isWholesaler && isOwner ? (
             <button 
               onClick={handleShowDetail}
               className="w-full bg-emerald-50 text-[#064E3B] border border-emerald-100 py-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 hover:bg-emerald-100 transition-all pointer-events-auto"
             >
               تعديل البيانات
             </button>
           ) : (
             <div className="w-full bg-gray-50/80 backdrop-blur-sm text-gray-400 py-2.5 rounded-2xl font-black text-[10px] text-center border border-gray-100">
               عرض تفاصيل المنتج
             </div>
           )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col pointer-events-none">
        <div className="flex justify-between items-start mb-1" dir="rtl">
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{t(`categories.${product.category.toLowerCase()}`) || product.category}</p>
          <div className="flex items-center gap-1">
            <div className={cn("w-1.5 h-1.5 rounded-full", getStockColor())}></div>
            <span className="text-[10px] font-bold text-gray-400 capitalize whitespace-nowrap">
              {product.stockStatus === 'in_stock' ? 'متوفر' : product.stockStatus === 'low_stock' ? 'مخزون منخفض' : 'نفذت'}
            </span>
          </div>
        </div>

        <h3 className="text-sm font-black text-[#064E3B] line-clamp-2 mb-3 h-10 text-right" dir="rtl">{product.name}</h3>
        
        {/* Rating Stars */}
        <div className="flex items-center gap-1 mb-3 justify-end">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star 
              key={star}
              className={cn(
                "w-3 h-3",
                star <= (product.rating || 5) ? "fill-[#D4AF37] text-[#D4AF37]" : "text-gray-200"
              )}
            />
          ))}
        </div>
        
        <div className="mt-auto space-y-3">
          <div className="flex items-end justify-between" dir="rtl">
            <div className="text-right">
              <p className="text-[10px] text-gray-400 font-black uppercase mb-0.5">السعر شامل الضريبة</p>
              <div className="flex items-baseline gap-1 justify-end">
                <span className="text-2xl font-black text-[#064E3B]">{(totalPrice || 0).toLocaleString()}</span>
                <span className="text-[10px] font-black text-gray-400">دج</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold">
                السعر الصافي: <span className="text-gray-600">{(product.unitPrice || 0).toLocaleString()} دج</span>
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-50 flex items-center justify-between" dir="rtl">
            <div className="flex items-center gap-1.5 text-gray-500">
               <Package className="w-3.5 h-3.5" />
               <span className="text-[10px] font-bold">{product.unitWeight} كغ</span>
            </div>
            <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 px-2 py-1 rounded">
              +{product.taxRate * 100}% ضريبة
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
