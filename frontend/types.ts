export type Role = 'admin' | 'client';
export type Language = 'en' | 'ro';

export interface User {
  uid: string;
  email: string;
  name: string;
  role: Role;
  password?: string;
  isBanned?: boolean;
  loyaltyPoints: number;
  wishlist: string[];
  badges: string[];
}

export interface ProductVariant {
  name: string;
  image?: string;
  price_usd?: number;
}

export type ProductBadge = 'HOT' | 'NEW' | 'NONE' | '';

export interface Product {
  id: string;
  name: string;
  price_usd: number;
  category: string;
  image: string;
  link_sursa: string;
  inStock?: boolean;
  variants: ProductVariant[];
  sizes: string[];
  badge?: ProductBadge;
  created_at?: number;
}

export type OrderStatus = 'requested' | 'purchased' | 'in_warehouse' | 'shipped' | 'received' | 'returned';

export interface Order {
  id: string;
  user_id: string;
  product_id: string;
  variant: string;
  size: string;
  status: OrderStatus;
  greutate_produs?: number;
  parcel_id?: string;
  calc_product_total_ron?: number;
  calc_shipping_total_ron?: number;
  created_at: number;
  adminNotes?: string;
  rating?: number;
  pointsAwarded?: boolean;
  pointsUsed?: number;
}

export interface Parcel {
  id: string;
  awb: string;
  greutate_totala: number;
  cost_transport_total_ron: number;
  created_at: number;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  variant: string;
  size: string;
}

export interface AppSettings {
  CURS_VALUTAR: number;
  TAXA_KAKO: number;
  COMISION_ADMIN: number;
}

export interface PromoCode {
  code: string;
  discountPercent: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  isAdmin: boolean;
  text: string;
  timestamp: number;
}

export interface Ticket {
  id: string;
  user_id: string;
  subject: string;
  status: 'open' | 'closed';
  messages: TicketMessage[];
  created_at: number;
  hasUnreadUser: boolean;
  hasUnreadAdmin: boolean;
}

export interface ActivityLog {
  id: string;
  admin_email: string;
  action: string;
  timestamp: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  image?: string;
  created_at: number;
}
