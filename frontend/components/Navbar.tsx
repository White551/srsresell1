import React, { useState } from 'react';
import { ShoppingBag, Package, LogOut, User, Heart, Menu, X, Globe } from 'lucide-react';
import { useAppStore } from '../store.tsx';
import { useTranslation } from '../utils.ts';

interface NavbarProps {
  currentPath: string;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath }) => {
  const { currentUser, cart, wishlist, logout, language, tickets } = useAppStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const t = useTranslation(language);
  
  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const hasUnreadTickets = tickets.some(t => t.user_id === currentUser?.uid && t.hasUnreadUser);
  const hasUnreadAdminTickets = currentUser?.role === 'admin' && tickets.some(t => t.hasUnreadAdmin);
  const showDot = hasUnreadTickets || hasUnreadAdminTickets;

  const handleLogout = () => {
    logout();
    window.location.hash = '#/';
    setIsMobileMenuOpen(false);
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Mobile menu button */}
            <div className="flex items-center sm:hidden mr-2">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white focus:outline-none"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>

            <a href="#/" onClick={closeMenu} className="flex-shrink-0 flex items-center gap-2">
              <Package className="h-8 w-8 text-black dark:text-white" />
              <span className="font-bold text-xl tracking-tight text-black dark:text-white hidden sm:block">srs.resell</span>
            </a>
            
            {/* Desktop Menu */}
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              <a
                href="#/shop"
                className={`${
                  currentPath === '/shop'
                    ? 'border-black dark:border-white text-gray-900 dark:text-white'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
              >
                {t('nav.shop')}
              </a>
              <a
                href="#/topsellers"
                className={`${
                  currentPath === '/topsellers'
                    ? 'border-black dark:border-white text-gray-900 dark:text-white'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
              >
                {t('nav.topsellers')}
              </a>
              <a
                href="#/instock"
                className={`${
                  currentPath === '/instock'
                    ? 'border-black dark:border-white text-gray-900 dark:text-white'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
              >
                {t('nav.instock')}
              </a>
              <a
                href="#/news"
                className={`${
                  currentPath === '/news'
                    ? 'border-black dark:border-white text-gray-900 dark:text-white'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
              >
                {t('nav.news')}
              </a>
              <a
                href="#/faq"
                className={`${
                  currentPath === '/faq'
                    ? 'border-black dark:border-white text-gray-900 dark:text-white'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
              >
                {t('nav.faq')}
              </a>
              {currentUser?.role === 'admin' && (
                <a
                  href="#/admin"
                  className={`${
                    currentPath === '/admin'
                      ? 'border-black dark:border-white text-gray-900 dark:text-white'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                  } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors relative`}
                >
                  {t('nav.admin')}
                  {hasUnreadAdminTickets && <span className="absolute top-2 right-0 w-2 h-2 bg-red-500 rounded-full"></span>}
                </a>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-6">
            {currentUser ? (
              <div className="hidden sm:flex items-center gap-4">
                <a href="#/account" className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors relative">
                  <User className="h-4 w-4" />
                  <span className="font-medium">{currentUser.name}</span>
                  {showDot && <span className="absolute -top-1 -right-2 w-2 h-2 bg-red-500 rounded-full"></span>}
                </a>
                <button 
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-black dark:hover:text-white transition-colors flex items-center gap-1 text-sm font-medium"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="hidden sm:inline">{t('nav.logout')}</span>
                </button>
              </div>
            ) : (
              <a
                href="#/login"
                className="hidden sm:block text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors"
              >
                {t('nav.login')}
              </a>
            )}

            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block"></div>

            <a
              href="#/wishlist"
              onClick={closeMenu}
              className="relative p-2 text-gray-400 hover:text-red-500 transition-colors"
            >
              <span className="sr-only">View wishlist</span>
              <Heart className="h-6 w-6" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-[10px] font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full">
                  {wishlistCount}
                </span>
              )}
            </a>

            <a
              href="#/cart"
              onClick={closeMenu}
              className="relative p-2 text-gray-400 hover:text-black dark:hover:text-white transition-colors"
            >
              <span className="sr-only">View cart</span>
              <ShoppingBag className="h-6 w-6" />
              {cartItemsCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-[10px] font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-black dark:bg-white dark:text-black rounded-full">
                  {cartItemsCount}
                </span>
              )}
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="pt-2 pb-3 space-y-1 px-4">
            <a href="#/shop" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.shop')}</a>
            <a href="#/topsellers" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.topsellers')}</a>
            <a href="#/instock" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.instock')}</a>
            <a href="#/news" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.news')}</a>
            <a href="#/faq" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.faq')}</a>
            
            {currentUser ? (
              <>
                <a href="#/account" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between">
                  {t('nav.account')}
                  {hasUnreadTickets && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
                </a>
                {currentUser.role === 'admin' && (
                  <a href="#/admin" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between">
                    {t('nav.admin')}
                    {hasUnreadAdminTickets && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
                  </a>
                )}
                <button onClick={handleLogout} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30">{t('nav.logout')}</button>
              </>
            ) : (
              <a href="#/login" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700">{t('nav.login')}</a>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
