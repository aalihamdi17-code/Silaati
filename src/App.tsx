import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, toggleSidebar } from './store';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { RetailerDashboard } from './components/RetailerDashboard';
import { WholesalerDashboard } from './components/WholesalerDashboard';
import { DriverDashboard } from './components/DriverDashboard';
import { Marketplace } from './components/Marketplace';
import { CartPanel } from './components/CartPanel';
import { WelcomeFlow } from './components/WelcomeFlow';
import { motion, AnimatePresence } from 'motion/react';

import { ReturnsManager } from './components/ReturnsManager';
import { ProductDetail } from './components/ProductDetail';
import { RegistrationPage } from './components/RegistrationPage';
import { LoginPage } from './components/LoginPage';
import { ProfilePage } from './components/ProfilePage';

export default function App() {
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const sidebarOpen = useSelector((state: RootState) => state.ui.sidebarOpen);
  const currentView = useSelector((state: RootState) => state.ui.currentView);
  const cartOpen = useSelector((state: RootState) => state.cart.isOpen);
  const user = useSelector((state: RootState) => state.user.currentUser);
  const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated);

  // Sync HTML dir and font based on language
  useEffect(() => {
    const isRtl = i18n.language === 'ar' || i18n.language === 'dz';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
    
    // Set fonts (Cairo for Arabic, Inter/Outfit for others)
    if (isRtl) {
      document.body.style.fontFamily = "'Cairo', sans-serif";
    } else {
      document.body.style.fontFamily = "'Inter', sans-serif";
    }
  }, [i18n.language]);

  // Public views (Login/Register)
  if (currentView === 'login') return <LoginPage />;
  if (currentView === 'register') return <RegistrationPage />;

  if (!isAuthenticated || !user) {
    return <WelcomeFlow />;
  }

  const renderDashboard = () => {
    // Shared Views
    if (currentView === 'profile') return <ProfilePage />;

    if (user.role === 'wholesaler') {
      return <WholesalerDashboard />;
    }
    if (user.role === 'driver') {
      return <DriverDashboard />;
    }
    
    // Retailer Views
    switch (currentView) {
      case 'marketplace':
        return <Marketplace />;
      case 'returns':
        return <ReturnsManager />;
      case 'dashboard':
      default:
        return <RetailerDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-white flex font-sans">
      <Sidebar />
      
      <div className="flex-1 flex flex-col relative overflow-hidden bg-gray-50/30">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${user.role}-${currentView}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto"
            >
              {renderDashboard()}
            </motion.div>
          </AnimatePresence>
        </main>

        <CartPanel />

        {user.role === 'retailer' && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed bottom-8 right-8 z-40 bg-[#064E3B] text-white w-16 h-16 rounded-2xl shadow-2xl shadow-emerald-900/40 flex items-center justify-center border-4 border-white"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-scan-barcode"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8v8"/><path d="M10 8v8"/><path d="M14 8v8"/><path d="M17 8v8"/></svg>
          </motion.button>
        )}

        <ProductDetail />
      </div>
    </div>
  );
}
