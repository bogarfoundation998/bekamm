import { MenuItem, PromoVoucher, Review, UserProfile, Order } from './types';

// Hero image from generated assets
export const HERO_IMAGE_URL = ''; // Will refer to '/src/assets/images/hero_food_banner_1779785934308.png' in code

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: 'menu-1',
    name: 'Nasi Goreng Spesial BEKAM',
    description: 'Nasi goreng harum khas jawa dengan kecap manis premium, telur ceplok setengah matang, paha ayam suwir, bakso sapi, acar segar, dan kerupuk udang renyah.',
    price: 28000,
    originalPrice: 35000,
    category: 'makanan',
    rating: 4.9,
    ratingCount: 142,
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 12
  },
  {
    id: 'menu-2',
    name: 'Sate Ayam Madura (10 Tusuk)',
    description: 'Sate ayam empuk yang dipanggang di atas bara arang batok kelapa, disiram saus kacang kental gurih manis, kecap jeruk, irisan bawang merah, dan cabai rawit.',
    price: 32000,
    category: 'makanan',
    rating: 4.8,
    ratingCount: 98,
    image: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 15
  },
  {
    id: 'menu-3',
    name: 'Rendang Daging Sapi Padang',
    description: 'Daging sapi pilihan yang dimasak perlahan dengan santan kelapa murni dan puluhan rempah otentik minang selama 8 jam hingga bumbu meresap & menghitam sempurna.',
    price: 45000,
    originalPrice: 50000,
    category: 'makanan',
    rating: 4.95,
    ratingCount: 215,
    image: 'https://images.unsplash.com/photo-1626804475315-769a68661642?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 8
  },
  {
    id: 'menu-4',
    name: 'Mie Goreng Jawa Rasa Kuali',
    description: 'Mie telur basah khas Jogja dimasak dengan teknik api besar kuali besi, dilengkapi sayuran kol, sawi hijau, suwiran ayam kampung, telur orak-arik, dan taburan bawang goreng.',
    price: 24000,
    category: 'makanan',
    rating: 4.7,
    ratingCount: 74,
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 10
  },
  {
    id: 'menu-5',
    name: 'Pisang Goreng Keju Aren',
    description: 'Pisang tanduk dibalut tepung renyah tipis, digoreng keemasan lalu ditaburi serutan keju cheddar melimpah, siraman saus gula aren cair kental, dan cokelat meses premium.',
    price: 18000,
    category: 'camilan',
    rating: 4.6,
    ratingCount: 52,
    image: 'https://images.unsplash.com/photo-1566838217578-1903528a22d9?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 8
  },
  {
    id: 'menu-6',
    name: 'Es Teh Manis Melati Jumbo',
    description: 'Seduhan teh melati Tubruk racikan khusus yang wangi, pekat, disajikan dingin segar dengan es batu melimpah dan gula cair murni.',
    price: 6000,
    originalPrice: 8000,
    category: 'minuman',
    rating: 4.9,
    ratingCount: 310,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 3
  },
  {
    id: 'menu-7',
    name: 'Jus Alpukat Mentega Kocok',
    description: 'Alpukat mentega super lembut dikocok kasar, ditambah siraman susu kental manis cokelat premium di pinggir gelas, disajikan dingin kental nan creamy.',
    price: 16000,
    category: 'minuman',
    rating: 4.75,
    ratingCount: 88,
    image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 5
  },
  {
    id: 'menu-8',
    name: 'Es Jeruk Peras Segar',
    description: 'Jeruk peras murni pilihan (bukan konsentrat) yang disaring bersih, dikombinasikan dengan syrup gula pasir asli dan pecahan es batu kristal penyejuk dahaga.',
    price: 10000,
    category: 'minuman',
    rating: 4.8,
    ratingCount: 120,
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    preparationTime: 4
  }
];

export const DEFAULT_VOUCHERS: PromoVoucher[] = [
  {
    code: 'DISKON50',
    discountType: 'percentage',
    value: 50,
    minPurchase: 40000,
    description: 'Diskon 50% untuk semua menu dengan minimum pembelian Rp 40.000!'
  },
  {
    code: 'HEMAT20K',
    discountType: 'fixed',
    value: 20000,
    minPurchase: 50000,
    description: 'Potongan langsung Rp 20.000 dengan minimum pembelian Rp 50.000.'
  },
  {
    code: 'GRATISONGKIR',
    discountType: 'fixed',
    value: 10000,
    minPurchase: 30000,
    description: 'Potongan biaya delivery Rp 10.000 (setara gratis ongkir standar) min. pembelian Rp 30.000.'
  }
];

export const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    menuItemId: 'menu-1',
    userName: 'Budi Santoso',
    userEmail: 'budi@gmail.com',
    rating: 5,
    comment: 'Nasi gorengnya juara banget! Porsi banyak, ayam suwirnya melimpah dan harum kuali. Bakal langganan terus nih.',
    date: '2026-05-24T12:30:00Z'
  },
  {
    id: 'rev-2',
    menuItemId: 'menu-1',
    userName: 'Amelia Wijaya',
    userEmail: 'amelia@outlook.com',
    rating: 4,
    comment: 'Rasa gurihnya pas, bumbunya meresap sampai ke telur setengh matangnya. Delivery juga cepat nyampai.',
    date: '2026-05-23T18:45:00Z'
  },
  {
    id: 'rev-3',
    menuItemId: 'menu-3',
    userName: 'Dedi Kurniawan',
    userEmail: 'dedi.kur@gmail.com',
    rating: 5,
    comment: 'Rendangnya sangat lembut, bumbunya pekat hitam otentik mirip warung padang asli di Minang. Sangat direkomendasikan!',
    date: '2026-05-25T11:15:00Z'
  },
  {
    id: 'rev-4',
    menuItemId: 'menu-6',
    userName: 'Siti Rahma',
    userEmail: 'siti@gmail.com',
    rating: 5,
    comment: 'Wangi teh melatinya harum semerbak, manisnya pas ga bikin seret tenggorokan. Segar sekali diminum siang-siang.',
    date: '2026-05-25T14:10:00Z'
  }
];

export const INITIAL_USER: UserProfile = {
  email: 'bogarfoundation998@gmail.com',
  name: 'Pelanggan Setia BEKAM',
  role: 'user',
  addresses: ['Jl. Sudirman No. 45, Kebayoran Baru, Jakarta Selatan', 'Kantor Pusat GKBI Lt. 12, Semanggi, Jakarta Pusat'],
  balance: 250000 // In Rupiah ready to use
};

export const INITIAL_ADMIN: UserProfile = {
  email: 'admin@bekam.com',
  name: 'Resto Manager BEKAM',
  role: 'admin',
  addresses: ['Ruko BEKAM Blok A No. 3, Jakarta Selatan'],
  balance: 10000000
};

// Mock Database helpers using localStorage
export class MockDatabase {
  static getMenuItems(): MenuItem[] {
    const data = localStorage.getItem('bekam_menu');
    if (!data) {
      localStorage.setItem('bekam_menu', JSON.stringify(DEFAULT_MENU_ITEMS));
      return DEFAULT_MENU_ITEMS;
    }
    return JSON.parse(data);
  }

  static saveMenuItems(items: MenuItem[]) {
    localStorage.setItem('bekam_menu', JSON.stringify(items));
  }

  static getVouchers(): PromoVoucher[] {
    const data = localStorage.getItem('bekam_vouchers');
    if (!data) {
      localStorage.setItem('bekam_vouchers', JSON.stringify(DEFAULT_VOUCHERS));
      return DEFAULT_VOUCHERS;
    }
    return JSON.parse(data);
  }

  static saveVouchers(vouchers: PromoVoucher[]) {
    localStorage.setItem('bekam_vouchers', JSON.stringify(vouchers));
  }

  static getReviews(): Review[] {
    const data = localStorage.getItem('bekam_reviews');
    if (!data) {
      localStorage.setItem('bekam_reviews', JSON.stringify(DEFAULT_REVIEWS));
      return DEFAULT_REVIEWS;
    }
    return JSON.parse(data);
  }

  static saveReviews(reviews: Review[]) {
    localStorage.setItem('bekam_reviews', JSON.stringify(reviews));
  }

  static addReview(review: Review) {
    const reviews = this.getReviews();
    reviews.unshift(review);
    this.saveReviews(reviews);

    // Recalculate rating in Menu
    const menus = this.getMenuItems();
    const targetMenu = menus.find(m => m.id === review.menuItemId);
    if (targetMenu) {
      const menuReviews = reviews.filter(r => r.menuItemId === review.menuItemId);
      const totalRating = menuReviews.reduce((sum, r) => sum + r.rating, 0);
      targetMenu.rating = parseFloat((totalRating / menuReviews.length).toFixed(2));
      targetMenu.ratingCount = menuReviews.length;
      this.saveMenuItems(menus);
    }
  }

  static getOrders(): Order[] {
    const data = localStorage.getItem('bekam_orders');
    return data ? JSON.parse(data) : [];
  }

  static saveOrders(orders: Order[]) {
    localStorage.setItem('bekam_orders', JSON.stringify(orders));
  }

  static addOrder(order: Order) {
    const orders = this.getOrders();
    orders.unshift(order);
    this.saveOrders(orders);
  }

  static getActiveUser(): UserProfile {
    const data = localStorage.getItem('bekam_active_user');
    if (!data) {
      localStorage.setItem('bekam_active_user', JSON.stringify(INITIAL_USER));
      return INITIAL_USER;
    }
    return JSON.parse(data);
  }

  static saveActiveUser(user: UserProfile | null) {
    if (user) {
      localStorage.setItem('bekam_active_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('bekam_active_user');
    }
  }
}
