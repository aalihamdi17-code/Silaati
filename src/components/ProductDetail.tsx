import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, setSelectedProduct, addToCart, toggleCart, updateProductImage } from '../store';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart, Info, ShieldCheck, Truck, Scale, Package, ChevronLeft, Plus, Minus, Star, MessageSquare, Camera } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../lib/utils';
import { Review } from '../types';

export const ProductDetail: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const selectedProductId = useSelector((state: RootState) => state.ui.selectedProductId);
  const user = useSelector((state: RootState) => state.user.currentUser);
  const products = useSelector((state: RootState) => state.products.items);
  
  const product = products.find(p => p.id === selectedProductId);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localReviews, setLocalReviews] = useState<Review[]>([]);

  useEffect(() => {
    if (selectedProductId) {
      setQuantity(1);
      setActiveTab('details');
      setLocalReviews(product?.reviews || []);
    }
  }, [selectedProductId, product?.reviews]);

  if (!product) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedProductId) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        dispatch(updateProductImage({ id: selectedProductId, imageUrl: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(addToCart({ ...product, quantity }));
    closeModal();
    dispatch(toggleCart()); // Open cart for feedback
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !comment.trim()) return;

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      const newReview: Review = {
        id: `r-${Date.now()}`,
        userName: user.name,
        rating,
        comment,
        createdAt: new Date().toISOString().split('T')[0]
      };

      setLocalReviews(prev => [newReview, ...prev]);

      setComment('');
      setRating(5);
      setIsSubmitting(false);
    }, 800);
  };

  const incrementQty = () => setQuantity(prev => prev + 1);
  const decrementQty = () => setQuantity(prev => Math.max(1, prev - 1));

  const closeModal = () => {
    dispatch(setSelectedProduct(null));
  };

  const infoItems = [
    { icon: Scale, label: 'الوزن', value: `${product.unitWeight} كغ` },
    { icon: Package, label: 'حجم الحزمة', value: `${product.packSize} وحدات` },
    { icon: ShieldCheck, label: 'نسبة الضريبة', value: `${(product.taxRate * 100).toFixed(0)}% (مشمولة)` },
    { icon: Truck, label: 'أقل كمية طلب', value: `${product.moq} وحدات` },
  ];

  const averageRating = localReviews.length > 0
    ? (localReviews.reduce((acc, r) => acc + r.rating, 0) / localReviews.length).toFixed(1)
    : 'جديد';

  return (
    <AnimatePresence>
      {selectedProductId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="absolute inset-0 bg-emerald-950/40 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col md:flex-row-reverse"
            dir="rtl"
          >
            {/* Close Button Mobile */}
            <button 
              onClick={closeModal}
              className="absolute top-4 left-4 z-10 md:hidden bg-white/80 backdrop-blur-md p-2 rounded-full text-emerald-900"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Right: Image Section (Was Left in LTR) */}
            <div className="w-full md:w-5/12 bg-gray-50 flex items-center justify-center relative group overflow-hidden">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <Package className="w-20 h-20 text-emerald-100" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-60 group-hover:opacity-80 transition-opacity"></div>
              
              {/* IMAGE UPLOAD ACTIONS */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100">
                <button 
                  onClick={triggerFileInput}
                  className="bg-white/90 backdrop-blur-md p-4 rounded-full shadow-2xl hover:bg-emerald-600 hover:text-white transition-all transform hover:rotate-12"
                >
                  <Camera className="w-8 h-8" />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="absolute bottom-6 right-6 left-6 text-right">
                <div className="flex items-center gap-2 mb-2 justify-end">
                  <div className="flex items-center gap-1 bg-[#F59E0B] text-white px-2 py-0.5 rounded-full text-[10px] font-black">
                    <Star className="w-3 h-3 fill-current" />
                    {averageRating}
                  </div>
                  <span className="text-white/80 text-[10px] font-bold">({localReviews.length} مراجعات)</span>
                </div>
              </div>

              <button 
                onClick={closeModal}
                className="absolute top-6 right-6 hidden md:flex items-center gap-2 bg-white px-4 py-2 rounded-full text-xs font-black text-emerald-900 shadow-xl hover:bg-emerald-50 transition-colors"
                dir="ltr"
              >
                <ChevronLeft className="w-4 h-4" />
                رجوع للسوق
              </button>
            </div>

            {/* Left: Info Section (Was Right in LTR) */}
            <div className="w-full md:w-7/12 p-8 md:p-12 overflow-y-auto flex flex-col text-right">
              {/* Tabs */}
              <div className="flex gap-8 border-b border-gray-100 mb-8">
                <button 
                  onClick={() => setActiveTab('details')}
                  className={cn(
                    "pb-4 text-xs font-black uppercase tracking-widest transition-all relative",
                    activeTab === 'details' ? "text-emerald-900" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  تفاصيل المنتج
                  {activeTab === 'details' && <motion.div layoutId="tab" className="absolute bottom-0 inset-x-0 h-1 bg-emerald-700 rounded-full" />}
                </button>
                <button 
                  onClick={() => setActiveTab('reviews')}
                  className={cn(
                    "pb-4 text-xs font-black uppercase tracking-widest transition-all relative flex items-center gap-2",
                    activeTab === 'reviews' ? "text-emerald-900" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  المراجعات
                  <span className="bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-md text-[8px]">{localReviews.length}</span>
                  {activeTab === 'reviews' && <motion.div layoutId="tab" className="absolute bottom-0 inset-x-0 h-1 bg-emerald-700 rounded-full" />}
                </button>
              </div>

              <AnimatePresence mode="wait">
                {activeTab === 'details' ? (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex-1 flex flex-col"
                  >
                    <div className="mb-8">
                      <div className="flex items-center gap-2 mb-2 justify-end">
                        <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest px-2 py-1 bg-emerald-50 rounded-md">
                          {product.brand}
                        </span>
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                          • {t(`categories.${product.category.toLowerCase()}`) || product.category}
                        </span>
                      </div>
                      <h2 className="text-3xl font-black text-[#064E3B] leading-tight font-display mb-4">
                        {product.name}
                      </h2>
                      
                      <div className="flex items-baseline gap-2 justify-end">
                        <span className="text-4xl font-black text-[#064E3B]">
                          {((product.unitPrice || 0) * (1 + (product.taxRate || 0))).toLocaleString()}
                        </span>
                        <span className="text-lg font-black text-gray-400 uppercase tracking-widest">دج</span>
                        <span className="text-sm font-bold text-gray-400 mr-2">/ للوحدة</span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-bold mt-1">
                        السعر الصافي: <span className="text-gray-600">{(product.unitPrice || 0).toLocaleString()} دج</span> + {((product.taxRate || 0) * 100).toFixed(0)}% ضريبة
                      </p>
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed mb-8">
                      {product.description || "لا يوجد وصف متاح لهذا المنتج حاليا."}
                    </p>

                    {/* Specs Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      {infoItems.map((item, idx) => (
                        <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col gap-1 items-end">
                          <item.icon className="w-4 h-4 text-emerald-600 mb-1" />
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-tight">{item.label}</p>
                          <p className="text-sm font-black text-gray-900">{item.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Pack Info Card */}
                    <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100 mb-8">
                      <div className="flex items-center gap-2 mb-4 justify-end">
                        <Info className="w-4 h-4 text-emerald-600" />
                        <h4 className="text-xs font-black text-[#064E3B] uppercase tracking-widest">تفاصيل التعبئة</h4>
                      </div>
                      <div className="flex justify-between items-end">
                         <div className="text-left">
                           <p className="text-[10px] font-bold text-emerald-700/60 uppercase">حالة المخزون</p>
                           <p className={cn(
                             "text-xs font-black uppercase",
                             product.stockStatus === 'in_stock' ? 'text-emerald-600' : 'text-amber-500'
                           )}>
                             {product.stockStatus === 'in_stock' ? 'متوفر' : 'مخزون منخفض'} ({product.stockCount} قطعة متبقية)
                           </p>
                         </div>
                         <div className="text-right">
                           <p className="text-[10px] font-bold text-emerald-700/60 uppercase">طرد بالجملة ({product.packSize} وحدات)</p>
                           <p className="text-xl font-black text-[#064E3B]">{(product.packPrice || 0).toLocaleString()} دج</p>
                         </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="reviews"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex-1 flex flex-col"
                  >
                    {/* Add Review Form */}
                    <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
                      <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2 justify-end">
                        أضف مراجعة
                        <MessageSquare className="w-4 h-4 text-emerald-600" />
                      </h4>
                      <form onSubmit={handleAddReview} className="space-y-4">
                        <div className="flex items-center gap-2 justify-end">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button 
                              key={s} 
                              type="button"
                              onClick={() => setRating(s)}
                              className="focus:outline-none"
                            >
                              <Star className={cn("w-6 h-6 transition-all", s <= rating ? "fill-amber-400 text-amber-400 scale-110" : "text-gray-300")} />
                            </button>
                          ))}
                        </div>
                        <textarea 
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="ما رأيك في هذا المنتج؟"
                          className="w-full bg-white border border-gray-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none min-h-[100px] text-right"
                        />
                        <button 
                          type="submit"
                          disabled={isSubmitting || !comment.trim()}
                          className="w-full bg-emerald-900 text-white py-3 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-emerald-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {isSubmitting ? "جاري الإرسال..." : "إرسال المراجعة"}
                        </button>
                      </form>
                    </div>

                    {/* Review List */}
                    <div className="space-y-6">
                      {localReviews.length > 0 ? (
                        localReviews.map((review) => (
                          <div key={review.id} className="pb-6 border-b border-gray-50 last:border-0 text-right">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[10px] font-bold text-gray-400">{review.createdAt}</span>
                              <div>
                                <h5 className="text-sm font-black text-gray-900">{review.userName}</h5>
                                <div className="flex items-center gap-1 mt-1 justify-end">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star key={s} className={cn("w-3 h-3", s <= review.rating ? "fill-amber-400 text-amber-400" : "text-gray-200")} />
                                  ))}
                                </div>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12">
                          <p className="text-sm text-gray-400 font-bold">لا توجد مراجعات بعد. كن أول من يعلق!</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer Actions */}
              <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col sm:flex-row-reverse gap-4 bg-white sticky bottom-0">
                <div className="flex items-center bg-gray-50 rounded-2xl p-1 border border-gray-100">
                  <button 
                    onClick={incrementQty}
                    className="w-12 h-12 flex items-center justify-center hover:bg-white rounded-xl transition-colors text-gray-400 hover:text-emerald-600"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-black text-gray-900">{quantity}</span>
                  <button 
                    onClick={decrementQty}
                    className="w-12 h-12 flex items-center justify-center hover:bg-white rounded-xl transition-colors text-gray-400 hover:text-emerald-600"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>

                <button 
                  onClick={handleAddToCart}
                  disabled={product.stockStatus === 'out_of_stock'}
                  className="flex-1 bg-[#064E3B] hover:bg-[#065F46] text-white py-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-2xl shadow-emerald-900/20 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-5 h-5" />
                  أضف للسلة
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
