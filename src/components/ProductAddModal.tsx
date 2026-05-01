import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { addProduct, RootState } from '../store';
import { X, Camera, Package, DollarSign, Star, Percent, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import { cn } from '../lib/utils';

interface ProductAddModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProductAddModal: React.FC<ProductAddModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.currentUser);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'Groceries',
    unitPrice: 0,
    packPrice: 0,
    packSize: 1,
    taxRate: 0.19 as 0.09 | 0.19,
    rating: 5,
    imageUrl: '',
    description: '',
    stockCount: 100
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const newProduct: Product = {
      id: `manual_${Date.now()}`,
      ...formData,
      wholesalerId: user.id || 'wholesaler_1',
      stockStatus: formData.stockCount > 0 ? 'in_stock' : 'out_of_stock',
      stockCount: formData.stockCount,
      moq: 1,
      unitWeight: 1,
      reviews: []
    };

    dispatch(addProduct(newProduct));
    onClose();
    // Reset form
    setFormData({
      name: '',
      brand: '',
      category: 'Groceries',
      unitPrice: 0,
      packPrice: 0,
      packSize: 1,
      taxRate: 0.19,
      rating: 5,
      imageUrl: '',
      description: ''
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
            dir="rtl"
          >
            {/* Image Section */}
            <div className="w-full md:w-1/2 bg-gray-100 flex items-center justify-center relative min-h-[300px]">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              {formData.imageUrl ? (
                <div className="group relative w-full h-full">
                  <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                  >
                    <Camera className="w-10 h-10 text-white" />
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center gap-4 text-gray-400 hover:text-emerald-600 transition-colors"
                >
                  <div className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center">
                    <Camera className="w-8 h-8" />
                  </div>
                  <p className="font-bold text-sm">اختر صورة للمنتج</p>
                </button>
              )}
            </div>

            {/* Form Section */}
            <div className="flex-1 p-8 overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-gray-900">إضافة منتج جديد</h2>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400 uppercase mr-1">اسم المنتج</label>
                  <input
                    required
                    value={formData.name}
                    onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                    placeholder="مثال: زيت سميد 5 كغ"
                    className="w-full h-12 bg-gray-50 border border-gray-100 rounded-2xl px-4 font-bold text-gray-900 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 uppercase mr-1">العلامة التجارية</label>
                    <input
                      required
                      value={formData.brand}
                      onChange={e => setFormData(p => ({ ...p, brand: e.target.value }))}
                      placeholder="العلامة"
                      className="w-full h-12 bg-gray-50 border border-gray-100 rounded-2xl px-4 font-bold text-gray-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 uppercase mr-1">التصنيف</label>
                    <select
                      value={formData.category}
                      onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                      className="w-full h-12 bg-gray-50 border border-gray-100 rounded-2xl px-4 font-bold text-gray-900 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Groceries">مواد غذائية</option>
                      <option value="Beverages">مشروبات</option>
                      <option value="Cleaning">مواد تنظيف</option>
                      <option value="Dairy">مشتقات الحليب</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 uppercase mr-1 flex items-center gap-1">
                      <DollarSign className="w-3 h-3" /> السعر الفردي
                    </label>
                    <input
                      required
                      type="number"
                      value={formData.unitPrice || ''}
                      onChange={e => {
                        const val = parseFloat(e.target.value);
                        setFormData(p => ({ ...p, unitPrice: val, packPrice: val * p.packSize }));
                      }}
                      className="w-full h-12 bg-gray-50 border border-gray-100 rounded-2xl px-4 font-bold text-gray-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 uppercase mr-1 flex items-center gap-1">
                      <Package className="w-3 h-3" /> حجم الرزمة
                    </label>
                    <input
                      required
                      type="number"
                      value={formData.packSize || ''}
                      onChange={e => {
                        const val = parseInt(e.target.value);
                        setFormData(p => ({ ...p, packSize: val, packPrice: p.unitPrice * val }));
                      }}
                      className="w-full h-12 bg-gray-50 border border-gray-100 rounded-2xl px-4 font-bold text-gray-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 uppercase mr-1 flex items-center gap-1">
                       نسبة الضريبة (VAT)
                    </label>
                    <div className="flex gap-2">
                      {[0.09, 0.19].map(rate => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setFormData(p => ({ ...p, taxRate: rate as any }))}
                          className={cn(
                            "flex-1 h-12 rounded-2xl font-black text-sm border transition-all",
                            formData.taxRate === rate 
                              ? "bg-emerald-600 border-emerald-600 text-white shadow-lg" 
                              : "bg-gray-50 border-gray-100 text-gray-500"
                          )}
                        >
                          {rate * 100}%
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 uppercase mr-1 flex items-center gap-1">
                      <Package className="w-3 h-3" /> كمية المخزون
                    </label>
                    <div className="flex items-center bg-gray-50 border border-gray-100 rounded-2xl h-12 px-2">
                      <button
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, stockCount: Math.max(0, p.stockCount - 1) }))}
                        className="w-8 h-8 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={formData.stockCount}
                        onChange={e => setFormData(p => ({ ...p, stockCount: parseInt(e.target.value) || 0 }))}
                        className="flex-1 bg-transparent text-center font-black text-gray-900 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, stockCount: p.stockCount + 1 }))}
                        className="w-8 h-8 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-14 bg-[#064E3B] text-white rounded-2xl font-black shadow-xl shadow-emerald-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all mt-6"
                >
                  إضافة المنتج للمخزن
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
