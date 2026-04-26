import React from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useAppStore } from '../store.tsx';

export const Landing: React.FC = () => {
  const { currentUser } = useAppStore();

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl text-center space-y-8">
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
          International shopping, <br className="hidden sm:block" />
          <span className="text-gray-400">simplified.</span>
        </h1>
        <p className="mt-4 text-xl text-gray-500 max-w-2xl mx-auto">
          Minimalist proxy platform. You choose the products, we handle the purchase, taxes, and shipping to your door. No hidden fees.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="#/shop"
            className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md text-white bg-black hover:bg-gray-800 md:text-lg transition-colors"
          >
            <ShoppingBag className="mr-2 h-5 w-5" />
            SHOP NOW
          </a>
          <a
            href={currentUser ? "#/account" : "#/login"}
            className="inline-flex items-center justify-center px-8 py-4 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 md:text-lg transition-colors"
          >
            {currentUser ? "MY ACCOUNT (TRACKING)" : "VIEW ACCOUNT"}
            <ArrowRight className="ml-2 h-5 w-5" />
          </a>
        </div>
      </div>
    </div>
  );
};
