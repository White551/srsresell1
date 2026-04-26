import React, { useState, useMemo, useEffect } from 'react';
import { Search, Heart } from 'lucide-react';
import { useAppStore } from '../store.tsx';
import { calculateProductCost, formatMoney, useTranslation } from '../utils.ts';
import { PRODUCT_CATEGORIES } from '../constants.ts';

export const InStock: React.FC = () => {
  const { products, settings, wishlist, toggleWishlist, language } = useAppStore();
  const t = useTranslation(language);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  const categories = useMemo(() => {
    const cats = new Set([...PRODUCT_CATEGORIES, ...products.map(p => p.category)]);
    return ['All', ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      if (!p.inStock) return false;
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    result.sort((a, b) => {
      const costA = calculateProductCost(a.price_usd, settings).total;
      const costB = calculateProductCost(b.price_usd, settings).total;
      if (sortBy === 'price-asc') return costA - costB;
      if (sortBy === 'price-desc') return costB - costA;
      return (b.created_at || 0) - (a.created_at || 0);
    });

    return result;
  }, [products, searchTerm, selectedCategory, sortBy, settings]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, sortBy]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const currentProducts = filteredProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{t('nav.instock')}</h1>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm transition-colors"
              placeholder={t('shop.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm rounded-md border transition-colors"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">{t('shop.all')}</option>
            {categories.filter(c => c !== 'All').map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm rounded-md border transition-colors"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">{t('shop.sort.newest')}</option>
            <option value="price-asc">{t('shop.sort.asc')}</option>
            <option value="price-desc">{t('shop.sort.desc')}</option>
          </select>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          {t('shop.empty')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
            {currentProducts.map((product) => {
              const cost = calculateProductCost(product.price_usd, settings);
              const isWishlisted = wishlist.includes(product.id);
              
              return (
                <div key={product.id} className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
                  <button 
                    onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
                    className="absolute top-2 right-2 z-10 p-1.5 sm:p-2 rounded-full bg-white/80 dark:bg-gray-900/80 hover:bg-white dark:hover:bg-gray-900 transition-colors"
                  >
                    <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600 dark:text-gray-300'}`} />
                  </button>
                  <a href={`#/product/${product.id}`} className="flex-1 flex flex-col cursor-pointer">
                    <div className="absolute top-2 left-2 bg-green-500 text-white text-[10px] sm:text-xs font-bold px-2 py-1 rounded-full z-10">
                      IN STOCK
                    </div>
                    <div className="aspect-w-1 aspect-h-1 bg-gray-200 dark:bg-gray-700 group-hover:opacity-75 transition-opacity">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-32 sm:h-40 object-cover object-center"
                      />
                    </div>
                    <div className="flex-1 p-3 sm:p-4 space-y-1 sm:space-y-2 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">{product.category}</p>
                        <h3 className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white line-clamp-2">
                          {product.name}
                        </h3>
                      </div>
                      <div className="pt-2 sm:pt-4 flex items-center justify-between">
                        <p className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">{formatMoney(cost.total)}</p>
                      </div>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center space-x-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 sm:px-4 sm:py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                Prev
              </button>
              <span className="px-3 py-1.5 sm:px-4 sm:py-2 text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 sm:px-4 sm:py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
