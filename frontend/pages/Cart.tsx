import React, { useState } from 'react';
import { Trash2, ArrowRight, Tag, Coins } from 'lucide-react';
import { useAppStore } from '../store.tsx';
import { calculateProductCost, formatMoney, useTranslation } from '../utils.ts';

export const Cart: React.FC = () => {
  const { cart, settings, appliedPromo, applyPromo, removePromo, removeFromCart, checkout, currentUser, language } = useAppStore();
  const t = useTranslation(language);
  const [promoInput, setPromoInput] = useState('');
  const [pointsToUse, setPointsToUse] = useState<number | ''>('');

  const totals = cart.reduce((acc, item) => {
    const variantPrice = item.product.variants.find(v => v.name === item.variant)?.price_usd || item.product.price_usd;
    const cost = calculateProductCost(variantPrice, settings);
    return {
      baseRon: acc.baseRon + (cost.baseRon * item.quantity),
      total: acc.total + (cost.total * item.quantity)
    };
  }, { baseRon: 0, total: 0 });

  let finalTotal = totals.total;
  let discountAmount = 0;

  if (appliedPromo) {
    discountAmount = totals.baseRon * (appliedPromo.discountPercent / 100);
    finalTotal -= discountAmount;
  }

  let pointsDiscount = 0;
  const maxPoints = Math.min(currentUser?.loyaltyPoints || 0, Math.floor(finalTotal));
  const parsedPoints = typeof pointsToUse === 'number' ? pointsToUse : 0;
  
  if (parsedPoints > 0 && currentUser) {
    pointsDiscount = Math.min(parsedPoints, maxPoints);
    finalTotal -= pointsDiscount;
  }

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim()) {
      applyPromo(promoInput.trim());
      setPromoInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('cart.empty')}</h2>
        <a
          href="#/shop"
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-black dark:bg-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
        >
          {t('product.back')} {t('nav.shop')}
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">{t('cart.title')}</h1>
      
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
        <div className="lg:col-span-7">
          <ul role="list" className="border-t border-b border-gray-200 dark:border-gray-700 divide-y divide-gray-200 dark:divide-gray-700">
            {cart.map((item) => {
              const variantPrice = item.product.variants.find(v => v.name === item.variant)?.price_usd || item.product.price_usd;
              const cost = calculateProductCost(variantPrice, settings);
              const variantImage = item.product.variants.find(v => v.name === item.variant)?.image;
              const displayImage = variantImage || item.product.image;

              return (
                <li key={item.id} className="flex py-6 sm:py-10">
                  <div className="flex-shrink-0">
                    <img
                      src={displayImage}
                      alt={item.product.name}
                      className="w-24 h-24 rounded-md object-cover object-center sm:w-32 sm:h-32 border border-gray-200 dark:border-gray-700"
                    />
                  </div>

                  <div className="ml-4 flex-1 flex flex-col justify-between sm:ml-6">
                    <div className="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                      <div>
                        <div className="flex justify-between">
                          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white">
                            {item.product.name}
                          </h3>
                        </div>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {item.product.category} 
                          {item.variant && item.variant !== 'Default' ? ` | ${t('product.variant')}: ${item.variant}` : ''} 
                          {item.size && item.size !== 'Default' ? ` | ${t('product.size')}: ${item.size}` : ''}
                        </p>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                            {formatMoney(cost.total)} <span className="text-gray-400 dark:text-gray-500 text-xs font-normal">/ ea</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 sm:mt-0 sm:pr-9 flex items-center justify-between">
                        <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800">
                           <span className="px-3 py-1 text-sm text-gray-600 dark:text-gray-300">Qty: {item.quantity}</span>
                        </div>

                        <div className="absolute top-0 right-0 sm:relative sm:top-auto sm:right-auto">
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="-m-2 p-2 inline-flex text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <span className="sr-only">Remove</span>
                            <Trash2 className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Order summary */}
        <section className="mt-16 bg-gray-50 dark:bg-gray-800 rounded-lg px-4 py-6 sm:p-6 lg:p-8 lg:mt-0 lg:col-span-5 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">Order Summary</h2>

          <dl className="mt-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <dt className="text-gray-600 dark:text-gray-400">{t('cart.subtotal')}</dt>
              <dd className="font-medium text-gray-900 dark:text-white">{formatMoney(totals.total)}</dd>
            </div>

            {appliedPromo && (
              <div className="flex items-center justify-between text-sm text-green-600 dark:text-green-400">
                <dt className="flex items-center gap-1">
                  <Tag size={14} />
                  Discount ({appliedPromo.code})
                  <button onClick={removePromo} className="ml-2 text-xs underline hover:text-green-800 dark:hover:text-green-200">Remove</button>
                </dt>
                <dd className="font-medium">-{formatMoney(discountAmount)}</dd>
              </div>
            )}

            {pointsDiscount > 0 && (
              <div className="flex items-center justify-between text-sm text-blue-600 dark:text-blue-400">
                <dt className="flex items-center gap-1">
                  <Coins size={14} />
                  Loyalty Points Used
                </dt>
                <dd className="font-medium">-{formatMoney(pointsDiscount)}</dd>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
              <dt className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <span>{t('cart.shipping')}</span>
              </dt>
              <dd className="text-sm font-medium text-gray-900 dark:text-white">{t('cart.shipping_later')}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
              <dt className="text-base font-medium text-gray-900 dark:text-white">{t('cart.total')}</dt>
              <dd className="text-base font-bold text-gray-900 dark:text-white">{formatMoney(finalTotal)}</dd>
            </div>
          </dl>

          {/* Promo Code Input */}
          {!appliedPromo && (
            <form onSubmit={handleApplyPromo} className="mt-6 flex gap-2">
              <input
                type="text"
                placeholder="Promo code"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                className="block w-full border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white sm:text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 border"
              />
              <button
                type="submit"
                className="bg-gray-200 dark:bg-gray-600 text-gray-900 dark:text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
              >
                Apply
              </button>
            </form>
          )}

          {/* Loyalty Points Input */}
          {currentUser && currentUser.loyaltyPoints > 0 && (
            <div className="mt-4 flex flex-col gap-2 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-md border border-blue-100 dark:border-blue-800">
              <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
                {t('cart.loyalty_use')} ({currentUser.loyaltyPoints} {t('cart.loyalty_available')})
              </span>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  min="0" 
                  max={maxPoints}
                  value={pointsToUse}
                  onChange={(e) => setPointsToUse(e.target.value === '' ? '' : parseInt(e.target.value))}
                  className="w-24 text-sm border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white px-2 py-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <span className="text-sm text-gray-500 dark:text-gray-400">PTS</span>
              </div>
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              onClick={() => checkout(parsedPoints)}
              className="w-full bg-black dark:bg-white border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-black dark:focus:ring-white flex justify-center items-center transition-colors"
            >
              {t('cart.checkout')}
              <ArrowRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
