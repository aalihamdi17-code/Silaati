import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, toggleCart, removeFromCart, updateQuantity, clearCart } from '../store';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Truck, CreditCard, ChevronRight, Minus, Plus, Trash2, Wallet, CheckCircle, Download, Share2, Mail, MessageCircle, Send, Facebook, Instagram, Package } from 'lucide-react';
import { cn } from '../lib/utils';
import { generateInvoicePDF } from '../services/pdfService';

export const CartPanel: React.FC = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.cart.isOpen);
  const user = useSelector((state: RootState) => state.user.currentUser);

  // CORRECT SELECTOR
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState<any>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [pdfLang, setPdfLang] = useState<'ar' | 'en' | 'fr'>('ar');

  const isRtl = i18n.language === 'ar' || i18n.language === 'dz';

  const subtotalNet = cartItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);
  const totalTax = cartItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity * item.taxRate), 0);
  const totalWithTax = subtotalNet + totalTax;

  // Group items by wholesaler for sub-orders
  const groupedByWholesaler: Record<string, typeof cartItems> = cartItems.reduce((acc, item) => {
    if (!acc[item.wholesalerId]) acc[item.wholesalerId] = [];
    acc[item.wholesalerId].push(item);
    return acc;
  }, {} as Record<string, typeof cartItems>);

  const handleCheckout = () => {
    const shipmentCost = Object.keys(groupedByWholesaler).length * 1500;
    const finalTotal = totalWithTax + shipmentCost;
    const orderId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const orderDetails = {
      id: orderId,
      items: [...cartItems],
      total: finalTotal,
      date: new Date().toLocaleDateString(),
      user: user
    };
    
    setLastOrderDetails(orderDetails);
    setCheckoutSuccess(true);
    dispatch(clearCart());
  };

  const handleDownloadPDF = async () => {
    if (!lastOrderDetails || isGeneratingPDF) return;
    setIsGeneratingPDF(true);
    try {
      const doc = await generateInvoicePDF(
        lastOrderDetails.items,
        lastOrderDetails.user,
        lastOrderDetails.total,
        lastOrderDetails.date,
        t,
        isRtl,
        pdfLang
      );
      doc.save(`Silaati_Invoice_${lastOrderDetails.id}_${pdfLang.toUpperCase()}.pdf`);
    } catch (err) {
      console.error('PDF generation failed', err);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleShare = async (platform: 'whatsapp' | 'facebook' | 'instagram' | 'email') => {
    if (isSharing || !lastOrderDetails || isGeneratingPDF) return;
    setIsSharing(true);
    setIsGeneratingPDF(true);
    
    const orderNum = lastOrderDetails.id;
    const shareUrl = window.location.href;
    const message = isRtl 
      ? `أهلاً، إليك فاتورة الطلب رقم #${orderNum} من تطبيق سلعتي. يمكنك تحميلها ومعاينتها من هنا: ${shareUrl}`
      : `Hello, here is the invoice for Order #${orderNum} from Silaati. You can download and preview it here: ${shareUrl}`;

    try {
      // 1. Generate PDF as File for Native Sharing (using selected language)
      const doc = await generateInvoicePDF(
        lastOrderDetails.items,
        lastOrderDetails.user,
        lastOrderDetails.total,
        lastOrderDetails.date,
        t,
        isRtl,
        pdfLang
      );
      
      const pdfBlob = doc.output('blob');
      const file = new File([pdfBlob], `Silaati_Invoice_${orderNum}.pdf`, { type: 'application/pdf' });

      // 2. Try Native File Sharing if supported
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Silaati Invoice #${orderNum}`,
          text: message,
        });
        setIsSharing(false);
        setIsGeneratingPDF(false);
        return;
      }
    } catch (err) {
      console.log('Native share failed', err);
    }
    
    // 3. Social Platform Fallbacks
    switch(platform) {
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`);
        break;
      case 'instagram':
        window.open(`https://www.instagram.com/direct/inbox/`);
        break;
      case 'email':
        window.open(`mailto:?subject=Silaati Invoice #${orderNum}&body=${encodeURIComponent(message)}`);
        break;
    }
    setIsSharing(false);
    setIsGeneratingPDF(false);
  };

  const handleClose = () => {
    setCheckoutSuccess(false);
    setLastOrderDetails(null);
    dispatch(toggleCart());
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(toggleCart())}
            className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={cn(
              "fixed top-0 bottom-0 w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col",
              isRtl ? "left-0" : "right-0"
            )}
          >
            <AnimatePresence mode="wait">
              {checkoutSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex-1 flex flex-col items-center justify-center p-8 text-center"
                >
                  <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle className="w-12 h-12 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 mb-2">{t('order_confirmed_successfully')}</h3>
                  <p className="text-sm text-gray-500 mb-6">Your order has been sent to wholesalers. You can now download your invoice.</p>

                  <div className="w-full space-y-4 mb-4">
                    <div className="flex items-center justify-between px-2">
                       <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Invoice Language</span>
                       <div className="flex gap-2">
                         {(['ar', 'en', 'fr'] as const).map((lang) => (
                           <button
                             key={lang}
                             onClick={() => setPdfLang(lang)}
                             className={cn(
                               "px-3 py-1 rounded-lg text-[10px] font-black transition-all border",
                               pdfLang === lang 
                                 ? "bg-emerald-900 text-white border-emerald-900 shadow-lg shadow-emerald-900/20" 
                                 : "bg-white text-gray-400 border-gray-100 hover:border-emerald-200"
                             )}
                           >
                             {lang.toUpperCase()}
                           </button>
                         ))}
                       </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 w-full gap-4 mb-8">
                    <motion.button 
                      whileTap={{ scale: 0.98 }}
                      onClick={handleDownloadPDF}
                      disabled={isGeneratingPDF}
                      className={cn(
                        "flex items-center justify-center gap-3 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all",
                        isGeneratingPDF 
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                          : "bg-emerald-900 text-white shadow-xl shadow-emerald-900/20"
                      )}
                    >
                      {isGeneratingPDF ? (
                        <>
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-emerald-600 rounded-full animate-spin" />
                          {t('generating') || 'Generating...'}
                        </>
                      ) : (
                        <>
                          <Download className="w-5 h-5" />
                          {t('download_invoice') || 'Download PDF'}
                        </>
                      )}
                    </motion.button>
                    
                    <div className="grid grid-cols-4 gap-3">
                      <button 
                        onClick={() => handleShare('whatsapp')}
                        disabled={isGeneratingPDF}
                        className={cn(
                          "flex items-center justify-center p-4 rounded-2xl border transition-all",
                          isGeneratingPDF ? "bg-gray-50 text-gray-300 border-gray-100" : "bg-green-50 text-green-600 border-green-100 hover:bg-green-100"
                        )}
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleShare('facebook')}
                        disabled={isGeneratingPDF}
                        className={cn(
                          "flex items-center justify-center p-4 rounded-2xl border transition-all",
                          isGeneratingPDF ? "bg-gray-50 text-gray-300 border-gray-100" : "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100"
                        )}
                        title="Facebook"
                      >
                        <Facebook className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleShare('instagram')}
                        disabled={isGeneratingPDF}
                        className={cn(
                          "flex items-center justify-center p-4 rounded-2xl border transition-all",
                          isGeneratingPDF ? "bg-gray-50 text-gray-300 border-gray-100" : "bg-pink-50 text-pink-600 border-pink-100 hover:bg-pink-100"
                        )}
                        title="Instagram"
                      >
                        <Instagram className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleShare('email')}
                        disabled={isGeneratingPDF}
                        className={cn(
                          "flex items-center justify-center p-4 rounded-2xl border transition-all",
                          isGeneratingPDF ? "bg-gray-50 text-gray-300 border-gray-100" : "bg-red-50 text-red-600 border-red-100 hover:bg-red-100"
                        )}
                        title="Email"
                      >
                        <Mail className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={handleClose}
                    className="text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-colors"
                  >
                    {t('close') || 'Close'}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="cart"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col h-full"
                >
                  <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-800">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-gray-900">{t('checkout')}</h2>
                        <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Smart Cart System</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => dispatch(toggleCart())}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {Object.keys(groupedByWholesaler).length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center">
                          <ShoppingBag className="w-10 h-10 text-gray-200" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-gray-900 font-bold">Your cart is empty</p>
                          <p className="text-xs text-gray-500">Add products from the marketplace to start.</p>
                        </div>
                        <button 
                          onClick={() => dispatch(toggleCart())}
                          className="px-6 py-2 bg-emerald-700 text-white rounded-full text-xs font-bold"
                        >
                          Browse Market
                        </button>
                      </div>
                    ) : (
                      Object.entries(groupedByWholesaler).map(([wholesalerId, wholesalerItems], index) => (
                        <div key={wholesalerId} className="space-y-4 animate-in slide-in-from-right-4 fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                          <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                             <span className="text-[10px] font-black uppercase text-emerald-600">Wholesaler: #{wholesalerId}</span>
                             <span className="text-[10px] font-bold text-gray-400">{wholesalerItems.length} items</span>
                          </div>

                          <div className="space-y-4">
                            {wholesalerItems.map(item => (
                              <div key={item.id} className="flex gap-4">
                                <div className="w-20 h-20 bg-gray-50 rounded-2xl overflow-hidden shadow-sm shrink-0 flex items-center justify-center">
                                  {item.imageUrl ? (
                                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <Package className="w-8 h-8 text-gray-200" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-sm font-bold text-gray-900 truncate">{item.name}</h4>
                                  <p className="text-[10px] text-gray-400 font-bold">{item.brand}</p>
                                  
                                  <div className="mt-3 flex items-center justify-between">
                                    <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                                      <button 
                                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                                        className="p-1 hover:bg-white rounded hover:shadow-sm text-gray-400 hover:text-emerald-800 transition-all"
                                      >
                                        <Minus className="w-3 h-3" />
                                      </button>
                                      <span className="text-xs font-black text-gray-800 min-w-4 text-center">{item.quantity}</span>
                                      <button 
                                        onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                                        className="p-1 hover:bg-white rounded hover:shadow-sm text-gray-400 hover:text-emerald-800 transition-all"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </div>
                                    <div className="flex flex-col items-end">
                                      <span className="text-sm font-black text-[#064E3B]">{((item.unitPrice || 0) * (1 + (item.taxRate || 0)) * (item.quantity || 0)).toLocaleString()} <span className="text-[10px]">DZD</span></span>
                                      <span className="text-[9px] font-bold text-gray-400">
                                        {((item.taxRate || 0) * 100).toFixed(0)}% VAT Incl.
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="p-3 bg-emerald-50/50 rounded-xl flex items-center justify-between">
                             <div className="flex items-center gap-2">
                                <Truck className="w-4 h-4 text-emerald-700" />
                                <span className="text-[10px] font-bold text-emerald-800">Est. Shipping: JAC Truck</span>
                             </div>
                             <span className="text-[10px] font-black text-emerald-800">1,500 DZD</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {cartItems.length > 0 && (
                    <div className="p-6 bg-white border-t border-gray-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500 font-medium">{t('subtotal') || 'Subtotal (Net)'}</span>
                          <span className="text-gray-900 font-bold">{(subtotalNet || 0).toLocaleString()} DZD</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500 font-medium">{t('total_vat') || 'Total VAT'}</span>
                          <span className="text-gray-900 font-bold">{(totalTax || 0).toLocaleString()} DZD</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500 font-medium">Estimated Logistics</span>
                          <span className="text-gray-900 font-bold">{(Object.keys(groupedByWholesaler).length * 1500).toLocaleString()} DZD</span>
                        </div>
                        <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
                          <span className="text-lg font-black text-gray-900">Total (TTC)</span>
                          <span className="text-lg font-black text-[#064E3B]">{(totalWithTax + Object.keys(groupedByWholesaler).length * 1500).toLocaleString()} DZD</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pb-8">
                        <button className="flex flex-col items-center justify-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100 hover:bg-emerald-100 transition-colors">
                          <Wallet className="w-6 h-6 text-emerald-700 mb-1" />
                          <span className="text-[10px] font-black text-emerald-800">{t('wallet_balance')}</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-4 bg-[#F59E0B]/10 rounded-2xl border border-[#F59E0B]/20 hover:bg-[#F59E0B]/20 transition-colors group">
                          <CreditCard className="w-6 h-6 text-[#F59E0B] mb-1" />
                          <span className="text-[10px] font-black text-[#F59E0B]">{t('credit_limit')}</span>
                        </button>
                      </div>

                      <motion.button 
                        whileTap={{ scale: 0.98 }}
                        onClick={handleCheckout}
                        className="w-full h-16 emerald-gradient text-white rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-emerald-900/30 group mb-6"
                      >
                        {t('confirm_order') || 'Confirm Order'}
                        <ChevronRight className={cn("w-5 h-5 group-hover:translate-x-1 transition-transform", isRtl && "rotate-180")} />
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
