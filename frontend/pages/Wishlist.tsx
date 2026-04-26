import React from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { useAppStore } from '../store.tsx';
import { calculateProductCost, formatMoney } from '../utils.ts';

export const Wishlist: React.FC = () => {
  const { products, settings, wishlist, toggleWishlist } = useAppStore();

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  if (wishlistedProducts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <Heart className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Your wishlist is empty</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Save items you love to your wishlist.</p>
        <a
          href="#/shop"
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-black dark:bg-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
        >
          Explore Shop
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Wishlist</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlistedProducts.map((product) => {
          const cost = calculateProductCost(product.price_usd, settings);
          
          return (
            <div key={product.id} className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
              <button 
                onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
                className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white/80 dark:bg-gray-900/80 hover:bg-white dark:hover:bg-gray-900 transition-colors"
                title="Remove from wishlist"
              >
                <Trash2 className="w-5 h-5 text-red-500" />
              </button>
              <a href={`#/product/${product.id}`} className="flex-1 flex flex-col cursor-pointer">
                <div className="aspect-w-1 aspect-h-1 bg-gray-200 dark:bg-gray-700 group-hover:opacity-75 transition-opacity">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover object-center"
                  />
                </div>
                <div className="flex-1 p-4 space-y-2 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{product.category}</p>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white line-clamp-2">
                      {product.name}
                    </h3>
                  </div>
                  <div className="pt-4 flex items-center justify-between">
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{formatMoney(cost.total)}</p>
                  </div>
                </div>
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};
