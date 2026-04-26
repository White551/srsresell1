import React, { useState } from 'react';
import { ArrowLeft, ShoppingBag, Star } from 'lucide-react';
import { useAppStore } from '../store.tsx';
import { calculateProductCost, formatMoney, getDefaultSizes, useTranslation } from '../utils.ts';
import { ProductVariant } from '../types.ts';

interface ProductDetailsProps {
  productId: string;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ productId }) => {
  const { products, settings, addToCart, language, orders } = useAppStore();
  const t = useTranslation(language);
  const product = products.find(p => p.id === productId);
  
  const variants = product?.variants || [];
  const sizes = product?.sizes && product.sizes.length > 0 ? product.sizes : (product ? getDefaultSizes(product.category) : []);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(variants.length === 1 ? variants[0] : null);
  const [selectedSize, setSelectedSize] = useState<string>('');

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Product not found</h2>
        <a href="#/shop" className="text-black dark:text-white underline mt-4 inline-block">Back to Shop</a>
      </div>
    );
  }

  const currentPrice = selectedVariant?.price_usd || product.price_usd;
  const cost = calculateProductCost(currentPrice, settings);
  const displayImage = selectedVariant?.image || product.image;

  const relatedProducts = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 5);

  const productOrders = orders.filter(o => o.product_id === product.id && o.rating);
  const avgRating = productOrders.length > 0 ? productOrders.reduce((acc, o) => acc + o.rating!, 0) / productOrders.length : 0;

  const handleAddToCart = () => {
    if (variants.length > 0 && !selectedVariant) {
      alert('Please select a variant.');
      return;
    }
    if (sizes.length > 0 && !selectedSize) {
      alert('Please select a size.');
      return;
    }
    addToCart(product, selectedVariant?.name || 'Default', selectedSize || 'Default');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <a href={product.inStock ? "#/instock" : "#/shop"} className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t('product.back')} {product.inStock ? t('nav.instock') : t('nav.shop')}
      </a>

      <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start">
        {/* Image gallery */}
        <div className="flex flex-col-reverse">
          <div className="w-full aspect-w-1 aspect-h-1 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden">
            <img
              src={displayImage}
              alt={product.name}
              className="w-full h-full object-center object-cover transition-all duration-300"
            />
          </div>
        </div>

        {/* Product info */}
        <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">{product.name}</h1>
          
          <div className="mt-3">
            <h2 className="sr-only">Product information</h2>
            <p className="text-3xl text-gray-900 dark:text-white">{formatMoney(cost.total)}</p>
          </div>

          <div className="mt-6">
            <h3 className="sr-only">Description</h3>
            <div className="text-base text-gray-700 dark:text-gray-300 space-y-4">
              {avgRating > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{avgRating.toFixed(1)} ({productOrders.length} reviews)</span>
                </div>
              )}
              <p>Category: <span className="font-medium">{product.category}</span></p>
              {product.inStock && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  {t('product.instock_badge')}
                </span>
              )}
            </div>
          </div>

          {variants.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-gray-900 dark:text-white font-medium">{t('product.variant')}</h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {variants.map((variant, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedVariant(variant)}
                    className={`${
                      selectedVariant?.name === variant.name
                        ? 'ring-2 ring-black dark:ring-white border-transparent bg-black dark:bg-white text-white dark:text-black'
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700'
                    } border rounded-md py-2 px-3 flex items-center justify-center text-xs font-medium uppercase transition-colors min-w-[3rem]`}
                  >
                    {variant.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-sm text-gray-900 dark:text-white font-medium">{t('product.size')}</h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {sizes.map((size, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSize(size)}
                    className={`${
                      selectedSize === size
                        ? 'ring-2 ring-black dark:ring-white border-transparent bg-black dark:bg-white text-white dark:text-black'
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700'
                    } border rounded-md py-2 px-3 flex items-center justify-center text-xs font-medium uppercase transition-colors min-w-[3rem]`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex sm:flex-col1">
            <button
              onClick={handleAddToCart}
              className="max-w-xs flex-1 bg-black dark:bg-white border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-black dark:focus:ring-white sm:w-full transition-colors"
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              {t('product.add_to_cart')}
            </button>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-24 border-t border-gray-200 dark:border-gray-700 pt-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{t('product.related')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
            {relatedProducts.map((rp) => {
              const rCost = calculateProductCost(rp.price_usd, settings);
              return (
                <a href={`#/product/${rp.id}`} key={rp.id} className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-w-1 aspect-h-1 bg-gray-200 dark:bg-gray-700 group-hover:opacity-75 transition-opacity">
                    <img src={rp.image} alt={rp.name} className="w-full h-32 sm:h-40 object-cover object-center" />
                  </div>
                  <div className="flex-1 p-3 sm:p-4 space-y-1 sm:space-y-2 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">{rp.category}</p>
                      <h3 className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white line-clamp-2">{rp.name}</h3>
                    </div>
                    <div className="pt-2 sm:pt-4 flex items-center justify-between">
                      <p className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">{formatMoney(rCost.total)}</p>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
