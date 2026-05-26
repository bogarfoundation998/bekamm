export type CategoryType = 'makanan' | 'minuman' | 'camilan';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number; // For discounted menus
  category: CategoryType;
  rating: number;
  ratingCount: number;
  image: string;
  isAvailable: boolean;
  preparationTime: number; // in minutes
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export type OrderStatus = 'pending' | 'cooking' | 'delivering' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  userEmail: string;
  userName: string;
  items: CartItem[];
  subtotal: number;
  discountApplied: number;
  deliveryFee: number;
  finalPrice: number;
  deliveryMethod: 'delivery' | 'pickup';
  paymentMethod: 'e-wallet' | 'cod' | 'credit-card';
  address: string;
  notes?: string;
  status: OrderStatus;
  orderDate: string;
  rating?: number;
  reviewText?: string;
  reviewDate?: string;
  driverName?: string;
}

export interface Review {
  id: string;
  menuItemId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  date: string;
}

export interface PromoVoucher {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minPurchase: number;
  description: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'admin' | 'system';
  text: string;
  timestamp: string;
}

export interface UserProfile {
  email: string;
  name: string;
  role: 'user' | 'admin';
  addresses: string[];
  balance: number;
}
