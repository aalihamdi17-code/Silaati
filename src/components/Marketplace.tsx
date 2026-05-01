import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductCard } from './ProductCard';
import { Product } from '../types';
import { WILAYAS } from '../constants';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Filter, SlidersHorizontal, ChevronDown, LayoutGrid, List, Search, Building2 } from 'lucide-react';

const SUPPLIERS = [
  { id: 's1', name: 'Al-Baraka Wholesale', logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1074', wilaya: 'Alger', tags: ['Groceries', 'Dairy'] },
  { id: 's2', name: 'SILA Distrib', logo: 'https://images.unsplash.com/photo-1583258292688-d5ec27974ee1?auto=format&fit=crop&q=80&w=1074', wilaya: 'Oran', tags: ['Beverages', 'Cleaning'] },
  { id: 's3', name: 'Nomad Foods', logo: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&q=80&w=1170', wilaya: 'Sétif', tags: ['Fruits', 'Vegetables'] },
  { id: 's4', name: 'Sahara Logistics', logo: 'https://images.unsplash.com/photo-1604719312566-8912e9227c67?auto=format&fit=crop&q=80&w=1074', wilaya: 'Adrar', tags: ['Dry Goods'] },
];

export const Marketplace: React.FC = () => {
  const { t } = useTranslation();
  const products = useSelector((state: RootState) => state.products.items);
  const [selectedWilaya, setSelectedWilaya] = useState('Alger');
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'All', label: 'الكل' },
    { id: 'Groceries', label: 'المواد الغذائية' },
    { id: 'Beverages', label: 'المشروبات' },
    { id: 'Dairy', label: 'الألبان' },
    { id: 'Cleaning', label: 'مواد التنظيف' }
  ];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = category === 'All' || p.category === category;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [category, searchQuery, products]);

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-[#064E3B] tracking-tight">سوق سيلاتي</h2>
          <p className="text-sm font-bold text-emerald-800/60 mt-1">المصدر الأول للمنتجات الجزائرية بالجملة</p>
        </div>

        {/* SEARCH BAR */}
        <div className="relative group w-full md:w-96">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-[#064E3B] transition-colors" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن منتج، علامة تجارية..."
            className="w-full pr-12 pl-4 py-4 bg-white rounded-2xl border border-gray-100 shadow-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all text-sm font-bold placeholder:text-gray-300"
          />
        </div>
      </div>

      {/* SUPPLIER LIST SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-[#064E3B] flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            قائمة الموردين
          </h3>
          <button className="text-xs font-black text-emerald-700 hover:underline">مشاهدة الكل</button>
        </div>
        
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {SUPPLIERS.map(supplier => (
            <motion.div
              whileHover={{ y: -4 }}
              key={supplier.id}
              className="min-w-[280px] bg-white rounded-3xl p-4 border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer hover:border-emerald-200 transition-all"
            >
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 flex items-center justify-center">
                {supplier.logo ? (
                  <img src={supplier.logo} alt={supplier.name} className="w-full h-full object-cover" />
                ) : (
                  <Building2 className="w-8 h-8 text-emerald-100" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-black text-gray-900">{supplier.name}</h4>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{supplier.wilaya}</p>
                <div className="flex gap-1 mt-1">
                  {supplier.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-[8px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded capitalize">{tag}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white/50 backdrop-blur-md p-2 rounded-[28px] border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={cn(
                "px-6 py-3 rounded-2xl text-xs font-black whitespace-nowrap transition-all",
                category === cat.id 
                ? "bg-[#064E3B] text-white shadow-xl shadow-emerald-900/20 scale-105" 
                : "text-gray-500 hover:bg-white hover:text-emerald-800"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full lg:w-auto border-t lg:border-t-0 pt-4 lg:pt-0">
          <div className="h-10 w-px bg-gray-100 hidden lg:block mx-2" />
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm grow lg:grow-0">
            <span className="text-[10px] font-black text-gray-400 uppercase">الولاية:</span>
            <select 
              value={selectedWilaya}
              onChange={(e) => setSelectedWilaya(e.target.value)}
              className="bg-transparent border-none text-xs font-black text-emerald-900 focus:ring-0 cursor-pointer"
            >
              {WILAYAS.map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl">
             <button className="p-2 bg-white rounded-lg shadow-sm text-[#064E3B]">
               <LayoutGrid className="w-4 h-4" />
             </button>
             <button className="p-2 text-gray-400">
               <List className="w-4 h-4" />
             </button>
          </div>
        </div>
      </div>

      {/* PRODUCTS GRID */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pt-4">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center rounded-3xl bg-white border border-gray-50">
          <div className="inline-flex p-8 rounded-full bg-emerald-50 mb-6">
             <Search className="w-12 h-12 text-emerald-200" />
          </div>
          <h3 className="text-xl font-black text-[#064E3B]">لم يتم العثور على نتائج</h3>
          <p className="text-gray-400 mt-2 font-bold">جرب تغيير كلمات البحث أو الفلاتر.</p>
        </div>
      )}
    </div>
  );
};
