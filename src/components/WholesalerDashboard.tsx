import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { BarChart3, Package, Users, ShoppingCart, TrendingUp, AlertTriangle, Plus, ArrowUpRight, ArrowDownRight, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { ProductAddModal } from './ProductAddModal';

import { ProductCard } from './ProductCard';

export const WholesalerDashboard: React.FC = () => {
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.user.currentUser);
  const products = useSelector((state: RootState) => state.products.items);
  const inventory = products.filter(p => p.wholesalerId === user?.id || !p.wholesalerId); // showing global ones too for now or filter strictly
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const stats = [
    { label: 'Total Sales', value: '1.2M DZD', icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+12%', up: true },
    { label: 'Active Orders', value: '24', icon: ShoppingCart, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+4', up: true },
    { label: 'Top Customers', value: '156', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50', trend: '+12', up: true },
    { label: 'Low Stock Items', value: '8', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', trend: '-2', up: false },
  ];

  return (
    <div className="space-y-8 relative">
      {/* Manager Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="bg-emerald-900/5 p-6 rounded-[32px] border border-emerald-100/50 w-full md:w-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Workspace Active</span>
          </div>
          <h1 className="text-3xl font-black text-[#064E3B] tracking-tight">Manager Workspace</h1>
          <p className="text-gray-500 font-bold text-sm">Welcome back, {user?.businessName || user?.name || 'Silaati Partner'}</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 bg-[#064E3B] text-white px-8 py-4 rounded-[24px] font-black shadow-2xl shadow-emerald-900/30 transition-all border-b-4 border-emerald-950"
          >
            <Plus className="w-5 h-5" />
            إضافة منتج جديد
          </motion.button>
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsAddModalOpen(true)}
        className="fixed bottom-24 right-8 z-40 w-14 h-14 bg-[#064E3B] text-white rounded-full shadow-2xl shadow-emerald-900/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-all md:hidden"
      >
        <Plus className="w-8 h-8" />
      </button>

      <ProductAddModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

      {/* Inventory Section */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-black text-gray-900">المخزن الحالي</h3>
            <p className="text-xs font-bold text-gray-400 mt-1 uppercase">إجمالي المنتجات: {inventory.length}</p>
          </div>
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-600" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {inventory.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-2xl", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <div className={cn("flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full", stat.up ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600")}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.trend}
              </div>
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">{stat.value}</p>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders List */ }
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-900 font-display">Recent Orders</h3>
            <button className="text-sm font-bold text-emerald-700 hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-emerald-200 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center font-bold text-emerald-800">
                    #{1024 + i}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-900">Boulangerie Al-Fath</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">12 Items • Alger Centre</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-emerald-900">45,600 DZD</p>
                  <p className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase inline-block">Processing</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Watch */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-900">Inventory Alerts</h3>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="space-y-4">
            {[
              { name: 'Coca-Cola 1.5L', stock: '12 packs', label: 'Low Stock' },
              { name: 'Cevital Oil 5L', stock: '0 units', label: 'Out of Stock' },
              { name: 'Fandy Flour 25kg', stock: '5 bags', label: 'Critical' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center p-2">
                    <Package className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-900">{item.name}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Left: {item.stock}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase inline-block",
                    item.label === 'Out of Stock' ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                  )}>
                    {item.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
