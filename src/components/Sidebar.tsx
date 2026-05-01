import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, toggleSidebar, logout } from '../store';
import { LayoutDashboard, Store, Truck, Wallet, FileText, Settings, X, LogOut, CreditCard, PlusCircle, Package, BarChart3, Map, RefreshCcw, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { setView } from '../store';

export const Sidebar: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.ui.sidebarOpen);
  const currentView = useSelector((state: RootState) => state.ui.currentView);
  const user = useSelector((state: RootState) => state.user.currentUser);

  if (!user) return null;

  const getMenuItems = () => {
    const common = [
      { id: 'profile', icon: UserIcon, label: t('profile') || 'الملف الشخصي' },
      { id: 'settings', icon: Settings, label: t('settings') }
    ];
    const analytics = { id: 'analytics', icon: BarChart3, label: 'Analytics' };
    
    switch (user.role) {
      case 'wholesaler':
        return [
          { id: 'dashboard', icon: LayoutDashboard, label: t('dashboard') },
          { id: 'add_product', icon: PlusCircle, label: 'Add Product' },
          { id: 'inventory', icon: Package, label: 'Inventory' },
          { id: 'orders', icon: FileText, label: t('orders') },
          analytics,
          ...common
        ];
      case 'driver':
        return [
          { id: 'dashboard', icon: LayoutDashboard, label: t('dashboard') },
          { id: 'routes', icon: Map, label: 'My Routes' },
          { id: 'logistics', icon: Truck, label: 'Logistics Requests' },
          ...common
        ];
      case 'retailer':
      default:
        return [
          { id: 'dashboard', icon: LayoutDashboard, label: t('dashboard') },
          { id: 'marketplace', icon: Store, label: t('marketplace') },
          { id: 'orders', icon: FileText, label: t('orders') },
          { id: 'returns', icon: RefreshCcw, label: 'AI Returns' },
          { id: 'wallet', icon: Wallet, label: t('wallet_balance') },
          { id: 'credit', icon: CreditCard, label: t('credit_limit') },
          ...common
        ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <motion.aside 
        initial={false}
        animate={{ 
          width: isOpen ? 260 : 0,
          opacity: isOpen ? 1 : 0
        }}
        className={cn(
          "fixed md:relative z-50 h-screen bg-[#064E3B] text-white flex flex-col transition-all overflow-hidden whitespace-nowrap",
          !isOpen && "md:w-0"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#F59E0B] rounded-xl flex items-center justify-center rotate-3 border-2 border-white/20">
              <span className="text-2xl font-black text-[#064E3B]">S</span>
            </div>
            <span className="text-xl font-bold tracking-tight">Silaati <span className="text-emerald-300">.</span></span>
          </div>
          <button 
            onClick={() => dispatch(toggleSidebar())}
            className="p-2 hover:bg-white/10 rounded-lg md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 mt-4 overflow-y-auto">
          <div className="space-y-1">
            {menuItems.map((item, index) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={index}
                  onClick={() => dispatch(setView(item.id))}
                  className={cn(
                    "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group",
                    isActive 
                      ? "bg-white/10 text-white shadow-lg" 
                      : "text-emerald-100/70 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className={cn(
                    "w-5 h-5",
                    isActive ? "text-[#F59E0B]" : "text-emerald-100/40 group-hover:text-emerald-100"
                  )} />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="bg-white/5 rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-emerald-300">Account Type</span>
              <span className="text-[10px] bg-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded-full border border-emerald-500/20 capitalize">{user.role}</span>
            </div>
            <p className="text-xs text-white font-bold truncate">{user.name}</p>
            <p className="text-[10px] text-emerald-100/60 truncate">{user.email}</p>
          </div>

          <button 
            onClick={() => dispatch(logout())}
            className="w-full flex items-center gap-4 px-4 py-3 text-red-300 hover:text-red-200 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">{t('logout')}</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
};
