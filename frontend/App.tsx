import React, { useState, useEffect } from 'react';
import { Camera, Mail, X, Database } from 'lucide-react';
import { AppProvider, useAppStore } from './store.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Landing } from './pages/Landing.tsx';
import { Shop } from './pages/Shop.tsx';
import { TopSellers } from './pages/TopSellers.tsx';
import { InStock } from './pages/InStock.tsx';
import { FAQ } from './pages/FAQ.tsx';
import { News } from './pages/News.tsx';
import { ProductDetails } from './pages/ProductDetails.tsx';
import { Cart } from './pages/Cart.tsx';
import { Admin } from './pages/Admin.tsx';
import { Login } from './pages/Login.tsx';
import { SignUp } from './pages/SignUp.tsx';
import { Account } from './pages/Account.tsx';
import { Wishlist } from './pages/Wishlist.tsx';
import { useTranslation } from './utils.ts';
import { isFirebaseConfigured } from './services/firebase.ts';

const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useAppStore();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => (
        <div 
          key={toast.id} 
          className={`flex items-center justify-between p-4 rounded-md shadow-lg text-white min-w-[250px] animate-fade-in-up ${
            toast.type === 'success' ? 'bg-green-600' : 
            toast.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
          }`}
        >
          <span className="text-sm font-medium">{toast.message}</span>
          <button onClick={() => removeToast(toast.id)} className="ml-4 hover:opacity-75">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

const FirebaseWarning: React.FC = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
    <div className="max-w-2xl bg-white p-8 rounded-xl shadow-lg border border-red-200 text-center">
      <Database className="w-16 h-16 text-red-500 mx-auto mb-4" />
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Baza de date nu este conectată!</h1>
      <p className="text-gray-600 mb-6 text-lg">
        Aplicația a fost actualizată pentru a folosi Firebase, dar cheile tale de acces lipsesc.
      </p>
      <div className="bg-gray-100 p-6 rounded-md text-left text-sm text-gray-800 space-y-3">
        <p><strong>Ce trebuie să faci:</strong></p>
        <ol className="list-decimal list-inside space-y-2 ml-2">
          <li>Deschide fișierul <code className="bg-gray-200 px-1 rounded">services/firebase.ts</code>.</li>
          <li>Înlocuiește valorile "LIPEȘTE_AICI_..." cu cheile reale din contul tău Firebase.</li>
          <li>Salvează fișierul. Această pagină va dispărea automat.</li>
        </ol>
        <p className="mt-4 text-xs text-gray-500">Dacă nu știi cum să obții cheile, citește instrucțiunile din fișierul README.md.</p>
      </div>
    </div>
  </div>
);

const AppContent: React.FC = () => {
  const [currentPath, setCurrentPath] = useState(window.location.hash || '#/');
  const { currentUser, language } = useAppStore();
  const t = useTranslation(language);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPath(window.location.hash || '#/');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (!isFirebaseConfigured) {
    return <FirebaseWarning />;
  }

  const renderPage = () => {
    if (currentPath.startsWith('#/product/')) {
      const productId = currentPath.split('#/product/')[1];
      return <ProductDetails productId={productId} />;
    }

    switch (currentPath) {
      case '#/':
        return <Landing />;
      case '#/login':
        return <Login />;
      case '#/signup':
        return <SignUp />;
      case '#/shop':
        return <Shop />;
      case '#/topsellers':
        return <TopSellers />;
      case '#/instock':
        return <InStock />;
      case '#/faq':
        return <FAQ />;
      case '#/news':
        return <News />;
      case '#/cart':
        return <Cart />;
      case '#/wishlist':
        return <Wishlist />;
      case '#/account':
        return currentUser ? <Account /> : <Login />;
      case '#/admin':
        return currentUser?.role === 'admin' ? <Admin /> : (
          <div className="flex-grow flex flex-col items-center justify-center text-center px-4">
            <p className="text-red-500 font-bold text-xl mb-4">Access Denied</p>
            <p className="text-gray-600 dark:text-gray-400 mb-6">This page requires administrator privileges.</p>
            <a href="#/login" className="text-black dark:text-white underline hover:text-gray-700">Go to Login</a>
          </div>
        );
      default:
        return <Landing />;
    }
  };

  return (
    <>
      <Navbar currentPath={currentPath.replace('#', '')} />
      <main className="flex-grow flex flex-col bg-brand-50 dark:bg-gray-900 transition-colors duration-200">
        {renderPage()}
      </main>
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-12 mt-auto transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <span className="font-bold text-xl tracking-tight text-black dark:text-white">srs.resell</span>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              &copy; {new Date().getFullYear()} srs.resell. All rights reserved.
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-center">
            <a href="https://donate.stripe.com/test" target="_blank" rel="noopener noreferrer" className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              {t('footer.coffee')}
            </a>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-black dark:hover:text-white transition-colors flex items-center gap-2">
              <Camera className="w-5 h-5" />
              <span className="text-sm font-medium">@srs.resell</span>
            </a>
            <a href="mailto:contact@srsresell.com" className="text-gray-400 hover:text-black dark:hover:text-white transition-colors flex items-center gap-2">
              <Mail className="w-5 h-5" />
              <span className="text-sm font-medium">contact@srsresell.com</span>
            </a>
          </div>
        </div>
      </footer>
      <ToastContainer />
    </>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
