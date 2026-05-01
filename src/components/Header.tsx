import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, toggleCart, toggleSidebar, logout, setView, setUser } from '../store';
import { Bell, ShoppingCart, Menu, Globe, User, Search, LogOut, Settings, ShieldCheck, Building, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Header: React.FC = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  
  const user = useSelector((state: RootState) => state.user.currentUser);
  const cartItemsCount = useSelector((state: RootState) => 
    state.cart.items.reduce((acc, item) => acc + item.quantity, 0)
  );

  const isRtl = i18n.language === 'ar' || i18n.language === 'dz';

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(setView('dashboard'));
  };

  const navigateToProfile = () => {
    dispatch(setView('profile'));
    setProfileOpen(false);
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 w-full bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => dispatch(toggleSidebar())}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors md:hidden"
        >
          <Menu className="w-5 h-5 text-gray-600" />
        </button>
        
        <div className="hidden md:flex items-center bg-gray-100 rounded-full px-4 py-2 w-96">
          <Search className="w-4 h-4 text-gray-400 mr-2 rtl:ml-2 rtl:mr-0" />
          <input 
            type="text" 
            placeholder={t('marketplace')} 
            className="bg-transparent border-none outline-none text-sm w-full font-sans"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {/* Language Selection */}
        <div className="relative group">
          <button className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors border border-transparent hover:border-gray-200">
            <Globe className="w-5 h-5 text-[#064E3B]" />
            <span className="text-xs font-semibold uppercase hidden sm:inline">{i18n.language}</span>
          </button>
          
          <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            <div className="p-2 grid gap-1">
              {[
                { code: 'ar', label: 'العربية', flag: '🇩🇿' },
                { code: 'fr', label: 'Français', flag: '🇫🇷' },
                { code: 'en', label: 'English', flag: '🇬🇧' },
                { code: 'dz', label: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', flag: 'ⵣ' },
                { code: 'es', label: 'Español', flag: '🇪🇸' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => changeLanguage(lang.code)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    i18n.language === lang.code ? 'bg-emerald-50 text-emerald-700 font-bold' : 'hover:bg-gray-50'
                  }`}
                >
                  <span>{lang.label}</span>
                  <span>{lang.flag}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <button 
          onClick={() => dispatch(toggleCart())}
          className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ShoppingCart className="w-5 h-5 text-gray-600" />
          {cartItemsCount > 0 && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 bg-[#F59E0B] text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1 border-2 border-white"
            >
              {cartItemsCount}
            </motion.span>
          )}
        </button>

        <div className="h-8 w-[1px] bg-gray-200 mx-2 hidden sm:block"></div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 hover:bg-gray-50 rounded-full transition-colors pr-3 rtl:pl-3 rtl:pr-1"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-xs border border-emerald-200">
              {user?.name ? user.name[0] : 'U'}
            </div>
            <div className="hidden lg:block text-left rtl:text-right">
              <p className="text-xs font-bold text-gray-900 leading-none">{user?.name || 'مستخدم'}</p>
              <p className="text-[10px] text-gray-500 capitalize">{t(user?.role || 'retailer')}</p>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 text-right"
                dir="rtl"
              >
                {/* Header with User Info */}
                <div className="p-4 bg-emerald-50/50 border-b border-gray-100">
                  <div className="flex items-center gap-3 mb-3 justify-start">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-emerald-900/20">
                      {user?.name ? user.name[0] : 'U'}
                    </div>
                    <div className="text-right">
                      <h4 className="text-sm font-bold text-gray-900">{user?.name}</h4>
                      <p className="text-[10px] text-gray-500 font-medium italic">{user?.email}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-600 bg-white/70 px-2 py-1.5 rounded-lg border border-emerald-100 justify-start">
                      <Building className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="font-bold truncate">{user?.businessName || user?.shopName || user?.name}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-2">
                  <button 
                    onClick={navigateToProfile}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors justify-start"
                  >
                    <Settings className="w-4 h-4" />
                    {t('account_settings') || 'إعدادات الحساب'}
                  </button>
                  <button 
                    onClick={navigateToProfile}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors justify-start"
                  >
                    <User className="w-4 h-4" />
                    {t('profile') || 'الملف الشخصي'}
                  </button>
                </div>

                {/* Dev Actions: Role Switcher */}
                <div className="p-2 border-t border-dashed border-gray-200">
                  <p className="text-[9px] font-black uppercase text-gray-400 px-3 py-1 tracking-widest">تغيير الدور (للتجربة)</p>
                  <div className="flex gap-1 px-2">
                    {['retailer', 'wholesaler', 'driver'].map((role) => (
                      <button
                        key={role}
                        onClick={() => {
                          if (user) {
                            dispatch(setUser({ ...user, role: role as any }));
                            dispatch(setView('dashboard'));
                            setProfileOpen(false);
                          }
                        }}
                        className={cn(
                          "flex-1 py-1 rounded-lg text-[9px] font-black uppercase transition-all",
                          user?.role === role ? "bg-emerald-900 text-white" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                        )}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Logout */}
                <div className="p-2 border-t border-gray-100 bg-gray-50/50">
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 transition-colors justify-start"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('logout') || 'تسجيل الخروج'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
