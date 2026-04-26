import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, writeBatch, increment } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './services/firebase.ts';
import { Product, Order, Parcel, CartItem, User, OrderStatus, ProductBadge, AppSettings, PromoCode, ToastMessage, Language, Ticket, ActivityLog, NewsArticle } from './types.ts';
import { DEFAULT_SETTINGS, MOCK_PROMO_CODES, MOCK_PRODUCTS, MOCK_NEWS } from './constants.ts';
import { generateId, calculateProductCost } from './utils.ts';
import { notifyOrderStatusChange } from './services/notifications.ts';

interface AppState {
  currentUser: User | null;
  users: User[];
  products: Product[];
  orders: Order[];
  parcels: Parcel[];
  cart: CartItem[];
  settings: AppSettings;
  promoCodes: PromoCode[];
  theme: 'light' | 'dark';
  language: Language;
  wishlist: string[];
  toasts: ToastMessage[];
  appliedPromo: PromoCode | null;
  tickets: Ticket[];
  activityLogs: ActivityLog[];
  news: NewsArticle[];
  
  login: (email: string, pass: string) => Promise<boolean>;
  signup: (name: string, email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  
  addToCart: (product: Product, variant: string, size: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  checkout: (pointsToUse?: number) => Promise<void>;
  
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  toggleWishlist: (productId: string) => Promise<void>;
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  applyPromo: (code: string) => boolean;
  removePromo: () => void;
  
  createTicket: (subject: string, message: string) => Promise<void>;
  addTicketMessage: (ticketId: string, message: string, isAdmin: boolean) => Promise<void>;
  closeTicket: (ticketId: string) => Promise<void>;
  markTicketAsRead: (ticketId: string, isAdmin: boolean) => Promise<void>;
  
  updateSettings: (newSettings: AppSettings) => Promise<void>;
  addPromoCode: (code: string, discountPercent: number) => Promise<void>;
  removePromoCode: (code: string) => Promise<void>;
  
  addUser: (user: Omit<User, 'uid'>) => Promise<void>;
  toggleUserBan: (userId: string, currentStatus: boolean) => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'created_at'>) => Promise<void>;
  importProducts: (newProducts: Omit<Product, 'id' | 'created_at'>[]) => Promise<void>;
  updateProductBadge: (productId: string, badge: ProductBadge) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, currentOrder: Order) => Promise<void>;
  updateOrderWeight: (orderId: string, weight: number) => Promise<void>;
  updateOrderNotes: (orderId: string, notes: string) => Promise<void>;
  rateOrder: (orderId: string, rating: number) => Promise<void>;
  createParcel: (parcel: Omit<Parcel, 'id' | 'created_at'>) => Promise<void>;
  assignOrderToParcel: (orderId: string, parcelId: string) => Promise<void>;
  addNewsArticle: (title: string, content: string, image: string) => Promise<void>;
  seedDatabase: () => Promise<void>;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [language, setLanguageState] = useState<Language>('en');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);

  // Persist cart in localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('srs_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('srs_cart', JSON.stringify(cart));
  }, [cart]);

  const wishlist = currentUser?.wishlist || [];

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // FIREBASE LISTENERS
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) return;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        const unsubUser = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
          if (docSnap.exists()) {
            setCurrentUser(docSnap.data() as User);
          }
        });
        return () => unsubUser();
      } else {
        setCurrentUser(null);
      }
    });

    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      setProducts(snap.docs.map(d => d.data() as Product));
    });

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      setOrders(snap.docs.map(d => d.data() as Order));
    });

    const unsubParcels = onSnapshot(collection(db, 'parcels'), (snap) => {
      setParcels(snap.docs.map(d => d.data() as Parcel));
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => d.data() as User));
    });

    const unsubTickets = onSnapshot(collection(db, 'tickets'), (snap) => {
      setTickets(snap.docs.map(d => d.data() as Ticket));
    });

    const unsubLogs = onSnapshot(collection(db, 'activityLogs'), (snap) => {
      setActivityLogs(snap.docs.map(d => d.data() as ActivityLog).sort((a, b) => b.timestamp - a.timestamp));
    });

    const unsubNews = onSnapshot(collection(db, 'news'), (snap) => {
      setNews(snap.docs.map(d => d.data() as NewsArticle).sort((a, b) => b.timestamp - a.timestamp));
    });

    const unsubPromo = onSnapshot(collection(db, 'promoCodes'), (snap) => {
      setPromoCodes(snap.docs.map(d => d.data() as PromoCode));
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'global'), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as AppSettings);
      }
    });

    return () => {
      unsubAuth();
      unsubProducts();
      unsubOrders();
      unsubParcels();
      unsubUsers();
      unsubTickets();
      unsubLogs();
      unsubNews();
      unsubPromo();
      unsubSettings();
    };
  }, []);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = generateId();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const logAction = useCallback(async (action: string) => {
    if (currentUser?.role === 'admin' && db) {
      const logRef = doc(collection(db, 'activityLogs'));
      await setDoc(logRef, {
        id: logRef.id,
        admin_email: currentUser.email,
        action,
        timestamp: Date.now()
      });
    }
  }, [currentUser]);

  const toggleTheme = useCallback(() => setTheme(prev => prev === 'light' ? 'dark' : 'light'), []);
  const setLanguage = useCallback((lang: Language) => setLanguageState(lang), []);

  const toggleWishlist = useCallback(async (productId: string) => {
    if (!currentUser || !db) {
      addToast('Please login to use the wishlist', 'error');
      window.location.hash = '#/login';
      return;
    }
    
    const newWishlist = currentUser.wishlist.includes(productId)
      ? currentUser.wishlist.filter(id => id !== productId)
      : [...currentUser.wishlist, productId];
    
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), { wishlist: newWishlist });
      if (currentUser.wishlist.includes(productId)) addToast('Removed from wishlist', 'info');
      else addToast('Added to wishlist', 'success');
    } catch (e) {
      addToast('Error updating wishlist', 'error');
    }
  }, [currentUser, addToast]);

  const applyPromo = useCallback((code: string) => {
    const promo = promoCodes.find(p => p.code.toUpperCase() === code.toUpperCase());
    if (promo) {
      setAppliedPromo(promo);
      addToast(`Promo code ${promo.code} applied!`, 'success');
      return true;
    }
    addToast('Invalid promo code', 'error');
    return false;
  }, [promoCodes, addToast]);

  const removePromo = useCallback(() => {
    setAppliedPromo(null);
    addToast('Promo code removed', 'info');
  }, [addToast]);

  const login = useCallback(async (email: string, pass: string) => {
    if (!auth) return false;
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      addToast('Logged in successfully');
      return true;
    } catch (e: any) {
      addToast(e.message || 'Login failed', 'error');
      return false;
    }
  }, [addToast]);

  const signup = useCallback(async (name: string, email: string, pass: string) => {
    if (!auth || !db) return false;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name,
        email,
        role: 'client',
        isBanned: false,
        loyaltyPoints: 0,
        wishlist: [],
        badges: ['Newbie']
      });
      addToast('Account created successfully');
      return true;
    } catch (e: any) {
      addToast(e.message || 'Signup failed', 'error');
      return false;
    }
  }, [addToast]);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    addToast('Logged out', 'info');
  }, [addToast]);

  const addToCart = useCallback((product: Product, variant: string, size: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.variant === variant && item.size === size);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id && item.variant === variant && item.size === size
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { id: generateId(), product, quantity: 1, variant, size }];
    });
    addToast('Added to cart');
  }, [addToast]);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const checkout = useCallback(async (pointsToUse: number = 0) => {
    if (!currentUser || !db) {
      addToast('Please login to complete your order.', 'error');
      window.location.hash = '#/login';
      return;
    }

    if (cart.length === 0) return;

    try {
      const batch = writeBatch(db);
      const inStockProductIdsToRemove: string[] = [];
      let totalOrderValue = 0;

      const newOrders: Order[] = cart.flatMap(item => {
        if (item.product.inStock) {
          inStockProductIdsToRemove.push(item.product.id);
        }
        
        const variantPrice = item.product.variants.find(v => v.name === item.variant)?.price_usd || item.product.price_usd;
        
        return Array.from({ length: item.quantity }).map(() => {
          const productCost = calculateProductCost(variantPrice, settings);
          
          let finalTotal = productCost.total;
          if (appliedPromo) {
             const discountAmount = productCost.baseRon * (appliedPromo.discountPercent / 100);
             finalTotal -= discountAmount;
          }
          
          totalOrderValue += finalTotal;

          return {
            id: generateId(),
            user_id: currentUser.uid,
            product_id: item.product.id,
            variant: item.variant,
            size: item.size,
            status: 'requested',
            calc_product_total_ron: finalTotal,
            created_at: Date.now(),
            pointsAwarded: false
          };
        });
      });

      // Apply points discount to first order just for tracking
      if (pointsToUse > 0 && newOrders.length > 0) {
        newOrders[0].pointsUsed = pointsToUse;
        newOrders[0].calc_product_total_ron = Math.max(0, (newOrders[0].calc_product_total_ron || 0) - pointsToUse);
        
        const userRef = doc(db, 'users', currentUser.uid);
        batch.update(userRef, { loyaltyPoints: increment(-pointsToUse) });
      }

      newOrders.forEach(order => {
        const orderRef = doc(db, 'orders', order.id);
        batch.set(orderRef, order);
      });
      
      inStockProductIdsToRemove.forEach(pid => {
        batch.delete(doc(db, 'products', pid));
      });

      await batch.commit();
      clearCart();
      setAppliedPromo(null);
      addToast('Order placed successfully!', 'success');
      window.location.hash = '#/account';
    } catch (e) {
      addToast('Checkout failed. Please try again.', 'error');
    }
  }, [cart, currentUser, clearCart, settings, appliedPromo, addToast]);

  // Tickets
  const createTicket = useCallback(async (subject: string, message: string) => {
    if (!currentUser || !db) return;
    
    const userOpenTickets = tickets.filter(t => t.user_id === currentUser.uid && t.status === 'open');
    if (userOpenTickets.length >= 1) {
      addToast('You can only have a maximum of 1 open ticket at a time.', 'error');
      return;
    }

    const ticketRef = doc(collection(db, 'tickets'));
    const newTicket: Ticket = {
      id: ticketRef.id,
      user_id: currentUser.uid,
      subject,
      status: 'open',
      created_at: Date.now(),
      hasUnreadAdmin: true,
      hasUnreadUser: false,
      messages: [{
        id: generateId(),
        senderId: currentUser.uid,
        senderName: currentUser.name,
        isAdmin: false,
        text: message,
        timestamp: Date.now()
      }]
    };
    
    try {
      await setDoc(ticketRef, newTicket);
      addToast('Support ticket created');
    } catch (e) {
      addToast('Error creating ticket', 'error');
    }
  }, [currentUser, tickets, addToast]);

  const addTicketMessage = useCallback(async (ticketId: string, message: string, isAdmin: boolean) => {
    if (!currentUser || !db) return;
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const newMessage = {
      id: generateId(),
      senderId: currentUser.uid,
      senderName: currentUser.name,
      isAdmin,
      text: message,
      timestamp: Date.now()
    };

    try {
      await updateDoc(doc(db, 'tickets', ticketId), {
        messages: [...ticket.messages, newMessage],
        hasUnreadAdmin: !isAdmin,
        hasUnreadUser: isAdmin
      });
      if (isAdmin) logAction(`Replied to ticket ${ticketId}`);
    } catch (e) {
      addToast('Error sending message', 'error');
    }
  }, [currentUser, tickets, logAction, addToast]);

  const closeTicket = useCallback(async (ticketId: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'tickets', ticketId), { status: 'closed' });
      logAction(`Closed ticket ${ticketId}`);
      addToast('Ticket closed');
    } catch (e) {
      addToast('Error closing ticket', 'error');
    }
  }, [logAction, addToast]);

  const markTicketAsRead = useCallback(async (ticketId: string, isAdmin: boolean) => {
    if (!db) return;
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;
    
    try {
      await updateDoc(doc(db, 'tickets', ticketId), {
        hasUnreadAdmin: isAdmin ? false : ticket.hasUnreadAdmin,
        hasUnreadUser: !isAdmin ? false : ticket.hasUnreadUser
      });
    } catch (e) {
      console.error(e);
    }
  }, [tickets]);

  // Admin Actions
  const updateSettings = useCallback(async (newSettings: AppSettings) => {
    if (!db) return;
    try {
      await setDoc(doc(db, 'settings', 'global'), newSettings);
      logAction('Updated global settings');
      addToast('Settings updated successfully');
    } catch (e) {
      addToast('Error updating settings', 'error');
    }
  }, [logAction, addToast]);

  const addPromoCode = useCallback(async (code: string, discountPercent: number) => {
    if (!db) return;
    try {
      await setDoc(doc(db, 'promoCodes', code.toUpperCase()), { code: code.toUpperCase(), discountPercent });
      logAction(`Added promo code ${code}`);
      addToast('Promo code added');
    } catch (e) {
      addToast('Error adding promo code', 'error');
    }
  }, [logAction, addToast]);

  const removePromoCode = useCallback(async (code: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'promoCodes', code));
      logAction(`Removed promo code ${code}`);
      addToast('Promo code removed');
    } catch (e) {
      addToast('Error removing promo code', 'error');
    }
  }, [logAction, addToast]);

  const addUser = useCallback(async (userData: Omit<User, 'uid'>) => {
    // Note: Creating auth users from client SDK requires them to be signed in. 
    // For a real app, use Firebase Admin SDK in a Cloud Function.
    // Here we just add the document for demo purposes.
    if (!db) return;
    try {
      const userRef = doc(collection(db, 'users'));
      await setDoc(userRef, { ...userData, uid: userRef.id, isBanned: false, loyaltyPoints: 0, wishlist: [], badges: ['Newbie'] });
      logAction(`Created user ${userData.email}`);
      addToast('User created (Database only)');
    } catch (e) {
      addToast('Error creating user', 'error');
    }
  }, [logAction, addToast]);

  const toggleUserBan = useCallback(async (userId: string, currentStatus: boolean) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'users', userId), { isBanned: !currentStatus });
      logAction(`Toggled ban status for user ${userId}`);
      addToast('User status updated', 'info');
    } catch (e) {
      addToast('Error updating user', 'error');
    }
  }, [logAction, addToast]);

  const addProduct = useCallback(async (productData: Omit<Product, 'id' | 'created_at'>) => {
    if (!db) return;
    try {
      const pRef = doc(collection(db, 'products'));
      await setDoc(pRef, { ...productData, id: pRef.id, created_at: Date.now() });
      logAction(`Added product ${productData.name}`);
      addToast('Product added');
    } catch (e) {
      addToast('Error adding product', 'error');
    }
  }, [logAction, addToast]);

  const importProducts = useCallback(async (newProducts: Omit<Product, 'id' | 'created_at'>[]) => {
    if (!db) return;
    try {
      const batch = writeBatch(db);
      newProducts.forEach(p => {
        const pRef = doc(collection(db, 'products'));
        batch.set(pRef, { ...p, id: pRef.id, created_at: Date.now() });
      });
      await batch.commit();
      logAction(`Imported ${newProducts.length} products`);
      addToast(`${newProducts.length} products imported successfully`);
    } catch (e) {
      addToast('Error importing products', 'error');
    }
  }, [logAction, addToast]);

  const updateProductBadge = useCallback(async (productId: string, badge: ProductBadge) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'products', productId), { badge });
      logAction(`Updated badge for product ${productId}`);
    } catch (e) {
      addToast('Error updating badge', 'error');
    }
  }, [logAction, addToast]);

  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus, currentOrder: Order) => {
    if (!db) return;
    try {
      const updates: any = { status };
      
      // Loyalty Points Logic (1 point per 50 RON)
      if (status === 'received' && !currentOrder.pointsAwarded) {
        const pointsToAward = Math.floor((currentOrder.calc_product_total_ron || 0) / 50);
        const userRef = doc(db, 'users', currentOrder.user_id);
        
        // Gamification Logic
        const userOrders = orders.filter(ord => ord.user_id === currentOrder.user_id && ord.status === 'received');
        const totalSpent = userOrders.reduce((acc, ord) => acc + (ord.calc_product_total_ron || 0), 0) + (currentOrder.calc_product_total_ron || 0);
        
        const user = users.find(u => u.uid === currentOrder.user_id);
        let newBadges = [...(user?.badges || [])];
        if (!newBadges.includes('First Purchase') && userOrders.length >= 0) newBadges.push('First Purchase');
        if (!newBadges.includes('Elite Buyer') && userOrders.length >= 9) newBadges.push('Elite Buyer');
        if (!newBadges.includes('Big Spender') && totalSpent >= 2000) newBadges.push('Big Spender');

        await updateDoc(userRef, { 
          loyaltyPoints: increment(pointsToAward),
          badges: newBadges
        });
        updates.pointsAwarded = true;
      }
      
      await updateDoc(doc(db, 'orders', orderId), updates);
      
      const user = users.find(u => u.uid === currentOrder.user_id);
      if (user) {
        notifyOrderStatusChange(user.email, user.uid, orderId, status);
      }

      logAction(`Updated order ${orderId} status to ${status}`);
      addToast(`Order status updated to ${status}`, 'info');
    } catch (e) {
      addToast('Error updating order', 'error');
    }
  }, [db, users, orders, logAction, addToast]);

  const updateOrderWeight = useCallback(async (orderId: string, weight: number) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), { greutate_produs: weight, status: 'in_warehouse' });
      logAction(`Updated weight for order ${orderId}`);
      addToast('Weight updated, status changed to In Warehouse');
    } catch (e) {
      addToast('Error updating weight', 'error');
    }
  }, [logAction, addToast]);

  const updateOrderNotes = useCallback(async (orderId: string, notes: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), { adminNotes: notes });
      logAction(`Updated notes for order ${orderId}`);
      addToast('Notes saved');
    } catch (e) {
      addToast('Error saving notes', 'error');
    }
  }, [logAction, addToast]);

  const rateOrder = useCallback(async (orderId: string, rating: number) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), { rating });
      addToast('Thank you for your review!');
    } catch (e) {
      addToast('Error saving review', 'error');
    }
  }, [addToast]);

  const createParcel = useCallback(async (parcelData: Omit<Parcel, 'id' | 'created_at'>) => {
    if (!db) return;
    try {
      const pRef = doc(collection(db, 'parcels'));
      await setDoc(pRef, { ...parcelData, id: pRef.id, created_at: Date.now() });
      logAction(`Created parcel ${parcelData.awb}`);
      addToast('Parcel created');
    } catch (e) {
      addToast('Error creating parcel', 'error');
    }
  }, [logAction, addToast]);

  const assignOrderToParcel = useCallback(async (orderId: string, parcelId: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'orders', orderId), { parcel_id: parcelId, status: 'shipped' });
      logAction(`Assigned order ${orderId} to parcel ${parcelId}`);
      addToast('Order assigned to parcel and shipped');
    } catch (e) {
      addToast('Error assigning parcel', 'error');
    }
  }, [logAction, addToast]);

  const addNewsArticle = useCallback(async (title: string, content: string, image: string) => {
    if (!db) return;
    try {
      const nRef = doc(collection(db, 'news'));
      await setDoc(nRef, { id: nRef.id, title, content, image, created_at: Date.now() });
      logAction(`Added news article: ${title}`);
      addToast('News article published');
    } catch (e) {
      addToast('Error publishing news', 'error');
    }
  }, [logAction, addToast]);

  const seedDatabase = useCallback(async () => {
    if (!db) return;
    try {
      const batch = writeBatch(db);
      MOCK_PRODUCTS.forEach(p => {
        batch.set(doc(db, 'products', p.id), p);
      });
      MOCK_PROMO_CODES.forEach(p => {
        batch.set(doc(db, 'promoCodes', p.code), p);
      });
      MOCK_NEWS.forEach(n => {
        batch.set(doc(db, 'news', n.id), n);
      });
      batch.set(doc(db, 'settings', 'global'), DEFAULT_SETTINGS);
      
      await batch.commit();
      addToast('Database seeded successfully!', 'success');
    } catch (e) {
      addToast('Error seeding database', 'error');
    }
  }, [addToast]);

  const value = {
    currentUser,
    users,
    products,
    orders,
    parcels,
    cart,
    settings,
    promoCodes,
    theme,
    language,
    wishlist,
    toasts,
    appliedPromo,
    tickets,
    activityLogs,
    news,
    login,
    signup,
    logout,
    addToCart,
    removeFromCart,
    clearCart,
    checkout,
    toggleTheme,
    setLanguage,
    toggleWishlist,
    addToast,
    removeToast,
    applyPromo,
    removePromo,
    createTicket,
    addTicketMessage,
    closeTicket,
    markTicketAsRead,
    updateSettings,
    addPromoCode,
    removePromoCode,
    addUser,
    toggleUserBan,
    addProduct,
    importProducts,
    updateProductBadge,
    updateOrderStatus,
    updateOrderWeight,
    updateOrderNotes,
    rateOrder,
    createParcel,
    assignOrderToParcel,
    addNewsArticle,
    seedDatabase
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
};
