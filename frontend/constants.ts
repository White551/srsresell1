import { AppSettings, PromoCode, Product, NewsArticle } from './types.ts';

export const DEFAULT_SETTINGS: AppSettings = {
  CURS_VALUTAR: 4.6,
  TAXA_KAKO: 0.037, // 3.7%
  COMISION_ADMIN: 0.12, // 12%
};

export const MOCK_PROMO_CODES: PromoCode[] = [
  { code: 'SRS10', discountPercent: 10 },
  { code: 'FREESHIP', discountPercent: 5 },
];

export const MOCK_USER_CLIENT = {
  uid: 'client-123',
  email: 'client@test.com',
  name: 'Client Demo',
  role: 'client' as const,
  password: 'client',
  isBanned: false,
  loyaltyPoints: 50, // 50 RON discount available
  wishlist: [],
  badges: ['Newbie'],
};

export const MOCK_USER_ADMIN = {
  uid: 'admin-456',
  email: 'admin@test.com',
  name: 'Admin Demo',
  role: 'admin' as const,
  password: 'admin',
  isBanned: false,
  loyaltyPoints: 0,
  wishlist: [],
  badges: ['Admin'],
};

export const PRODUCT_CATEGORIES = [
  'T-shirts',
  'Hoodies',
  'Sweatshirts',
  'Pants',
  'Jeans',
  'Shoes',
  'Accessories',
  'Top Sellers'
];

export const FAQS = [
  { 
    q: "How does the proxy service work?", 
    a: "You place an order through our platform. We purchase the item from the original seller, receive it at our warehouse, and weigh it to calculate international shipping before the final delivery process begins." 
  },
  { 
    q: "How is international shipping calculated?", 
    a: "Shipping is calculated based on the actual weight of your items once they arrive at our warehouse. You will be billed for shipping before the final dispatch." 
  },
  { 
    q: "What are the fees?", 
    a: "All processing and service fees are already included in the final price you see on the product page. There are no hidden costs." 
  },
  { 
    q: "How long does delivery take?", 
    a: "Domestic shipping to our warehouse usually takes 3-5 days. International shipping to your door typically takes an additional 10-15 business days." 
  },
  { 
    q: "Can I return or exchange items?", 
    a: "Yes, returns and exchanges are possible under certain conditions. Please contact our support team as soon as possible to initiate a return or exchange." 
  },
  {
    q: "Are the items authentic?",
    a: "We purchase items directly from the source links provided or from verified sellers, ensuring you receive exactly what you requested."
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1', name: 'Essential Heavyweight T-Shirt', price_usd: 18.00, category: 'T-shirts',
    image: 'https://picsum.photos/400/400?random=1', link_sursa: '#', inStock: false, badge: 'HOT',
    variants: [{ name: 'Black' }, { name: 'White' }, { name: 'Grey' }], sizes: ['S', 'M', 'L', 'XL'], created_at: Date.now() - 100000
  },
  {
    id: 'p2', name: 'Retro High-Top Sneakers', price_usd: 85.00, category: 'Shoes',
    image: 'https://picsum.photos/400/400?random=2', link_sursa: '#', inStock: false, badge: 'NEW',
    variants: [{ name: 'Red/White' }, { name: 'Blue/White' }], sizes: ['40', '41', '42', '43', '44'], created_at: Date.now() - 90000
  },
  {
    id: 'p3', name: 'Everyday Canvas Backpack', price_usd: 35.00, category: 'Accessories',
    image: 'https://picsum.photos/400/400?random=3', link_sursa: '#', inStock: true, badge: 'NONE',
    variants: [{ name: 'Olive' }, { name: 'Navy' }], sizes: ['One Size'], created_at: Date.now() - 80000
  },
  {
    id: 'p4', name: 'Oversized Zip-Up Hoodie', price_usd: 42.00, category: 'Hoodies',
    image: 'https://picsum.photos/400/400?random=4', link_sursa: '#', inStock: false, badge: 'HOT',
    variants: [{ name: 'Charcoal' }, { name: 'Sand' }], sizes: ['M', 'L', 'XL', 'XXL'], created_at: Date.now() - 70000
  },
  {
    id: 'p5', name: 'Vintage Wash Denim Jeans', price_usd: 55.00, category: 'Jeans',
    image: 'https://picsum.photos/400/400?random=5', link_sursa: '#', inStock: false, badge: 'NONE',
    variants: [{ name: 'Light Blue' }, { name: 'Washed Black' }], sizes: ['30', '32', '34', '36'], created_at: Date.now() - 60000
  },
  {
    id: 'p6', name: 'Classic Logo Baseball Cap', price_usd: 15.00, category: 'Accessories',
    image: 'https://picsum.photos/400/400?random=6', link_sursa: '#', inStock: true, badge: 'NEW',
    variants: [{ name: 'Black' }], sizes: ['One Size'], created_at: Date.now() - 50000
  },
  {
    id: 'p7', name: 'Fleece Sweatpants', price_usd: 38.00, category: 'Pants',
    image: 'https://picsum.photos/400/400?random=7', link_sursa: '#', inStock: false, badge: 'NONE',
    variants: [{ name: 'Heather Grey' }, { name: 'Black' }], sizes: ['S', 'M', 'L'], created_at: Date.now() - 40000
  },
  {
    id: 'p8', name: 'Lightweight Windbreaker', price_usd: 60.00, category: 'Sweatshirts',
    image: 'https://picsum.photos/400/400?random=8', link_sursa: '#', inStock: false, badge: 'NONE',
    variants: [{ name: 'Black/Neon' }], sizes: ['M', 'L', 'XL'], created_at: Date.now() - 30000
  },
  {
    id: 'p9', name: 'Crew Socks (3-Pack)', price_usd: 12.00, category: 'Accessories',
    image: 'https://picsum.photos/400/400?random=9', link_sursa: '#', inStock: true, badge: 'NONE',
    variants: [{ name: 'White' }, { name: 'Black' }], sizes: ['One Size'], created_at: Date.now() - 20000
  },
  {
    id: 'p10', name: 'Polarized Sunglasses', price_usd: 25.00, category: 'Accessories',
    image: 'https://picsum.photos/400/400?random=10', link_sursa: '#', inStock: false, badge: 'HOT',
    variants: [{ name: 'Matte Black' }, { name: 'Tortoise' }], sizes: ['One Size'], created_at: Date.now() - 10000
  }
];

export const MOCK_NEWS: NewsArticle[] = [
  {
    id: 'n1',
    title: 'Welcome to srs.resell!',
    content: 'We are thrilled to announce the launch of our new proxy platform. Enjoy seamless international shopping with transparent fees and fast shipping.',
    image: 'https://picsum.photos/800/400?random=20',
    created_at: Date.now() - 86400000 * 2
  },
  {
    id: 'n2',
    title: 'New Loyalty Program & Gamification',
    content: 'Earn points for every purchase! Get 1 point for every 50 RON spent. Plus, unlock exclusive badges as you shop more with us.',
    image: 'https://picsum.photos/800/400?random=21',
    created_at: Date.now() - 86400000 * 1
  }
];

export const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    'nav.shop': 'Shop',
    'nav.topsellers': 'Top Sellers',
    'nav.instock': 'In Stock',
    'nav.faq': 'FAQ',
    'nav.news': 'News',
    'nav.admin': 'Admin Panel',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    'nav.account': 'My Account',
    'shop.title': 'Shop',
    'shop.search': 'Search products...',
    'shop.all': 'All',
    'shop.sort.newest': 'Newest',
    'shop.sort.asc': 'Price: Low to High',
    'shop.sort.desc': 'Price: High to Low',
    'shop.empty': 'No products found matching your filters.',
    'product.back': 'Back to',
    'product.instock_badge': 'In Stock - Ready to ship',
    'product.variant': 'Variant',
    'product.size': 'Size',
    'product.add_to_cart': 'Add to Cart',
    'product.related': 'You might also like',
    'cart.title': 'My Cart',
    'cart.empty': 'Your cart is empty',
    'cart.subtotal': 'Products Subtotal',
    'cart.shipping': 'International Shipping',
    'cart.shipping_later': 'Calculated later',
    'cart.total': 'Estimated Total Now',
    'cart.checkout': 'Checkout',
    'cart.loyalty_use': 'How many points do you want to use?',
    'cart.loyalty_available': 'Available',
    'account.title': 'My Account',
    'account.history': 'Order History',
    'account.tickets': 'Support Tickets',
    'account.loyalty': 'Loyalty Points',
    'account.settings': 'Settings',
    'account.theme': 'Theme',
    'account.language': 'Language',
    'account.dark_mode': 'Dark Mode',
    'account.light_mode': 'Light Mode',
    'account.loyalty_desc': 'Earn 1 point for every 50 RON spent on completed orders. 1 Point = 1 RON discount.',
    'account.badges': 'Your Badges',
    'status.requested': 'Order Placed',
    'status.purchased': 'Purchased',
    'status.warehouse': 'Warehouse',
    'status.shipped': 'Shipped Int.',
    'status.received': 'Received',
    'status.returned': 'Returned',
    'footer.coffee': 'Buy us a coffee ☕',
    'news.title': 'Latest News',
  },
  ro: {
    'nav.shop': 'Magazin',
    'nav.topsellers': 'Cele mai vândute',
    'nav.instock': 'În Stoc',
    'nav.faq': 'Întrebări Frecvente',
    'nav.news': 'Noutăți',
    'nav.admin': 'Panou Admin',
    'nav.login': 'Autentificare',
    'nav.logout': 'Ieșire',
    'nav.account': 'Contul Meu',
    'shop.title': 'Magazin',
    'shop.search': 'Caută produse...',
    'shop.all': 'Toate',
    'shop.sort.newest': 'Cele mai noi',
    'shop.sort.asc': 'Preț: Mic la Mare',
    'shop.sort.desc': 'Preț: Mare la Mic',
    'shop.empty': 'Nu am găsit produse conform filtrelor.',
    'product.back': 'Înapoi la',
    'product.instock_badge': 'În Stoc - Gata de livrare',
    'product.variant': 'Variantă',
    'product.size': 'Mărime',
    'product.add_to_cart': 'Adaugă în Coș',
    'product.related': 'S-ar putea să-ți placă',
    'cart.title': 'Coșul Meu',
    'cart.empty': 'Coșul tău este gol',
    'cart.subtotal': 'Subtotal Produse',
    'cart.shipping': 'Transport Internațional',
    'cart.shipping_later': 'Se calculează ulterior',
    'cart.total': 'Total Estimat Acum',
    'cart.checkout': 'Finalizează Comanda',
    'cart.loyalty_use': 'Câte puncte vrei să folosești?',
    'cart.loyalty_available': 'Disponibile',
    'account.title': 'Contul Meu',
    'account.history': 'Istoric Comenzi',
    'account.tickets': 'Tichete Suport',
    'account.loyalty': 'Puncte de Loialitate',
    'account.settings': 'Setări',
    'account.theme': 'Temă',
    'account.language': 'Limbă',
    'account.dark_mode': 'Mod Întunecat',
    'account.light_mode': 'Mod Luminos',
    'account.loyalty_desc': 'Câștigi 1 punct la fiecare 50 RON cheltuiți pe comenzi finalizate. 1 Punct = 1 RON reducere.',
    'account.badges': 'Insignele Tale',
    'status.requested': 'Comandă Plasată',
    'status.purchased': 'Achiziționat',
    'status.warehouse': 'Depozit',
    'status.shipped': 'Trimis Internațional',
    'status.received': 'Primit',
    'status.returned': 'Returnat',
    'footer.coffee': 'Aici poți face cinste cu o cafea ☕',
    'news.title': 'Ultimele Noutăți',
  }
};
