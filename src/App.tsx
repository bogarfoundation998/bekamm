import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, ShoppingBag, ArrowRight, ShieldCheck, Award, Heart, Sparkles, Truck, Users, Gift
} from 'lucide-react';

import { MenuItem, CartItem, PromoVoucher, UserProfile } from './types';
import { MockDatabase } from './data';

// Component Imports
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import LiveChat from './components/LiveChat';
import MenuSection from './components/MenuSection';
import CartSection from './components/CartSection';
import CheckoutSection from './components/CheckoutSection';
import OrderTracking from './components/OrderTracking';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  // Global Layout Configurations
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState<string>('beranda');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  // Interactive Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // App States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedVoucher, setAppliedVoucher] = useState<PromoVoucher | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  // Load and apply initial context on boot
  useEffect(() => {
    // 1. Theme configuration
    const storedTheme = localStorage.getItem('bekam_theme');
    if (storedTheme === 'dark') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }

    // 2. Active User sync
    const user = MockDatabase.getActiveUser();
    if (user) {
      setCurrentUser(user);
    }

    // 3. Menu synchronisation
    setMenuItems(MockDatabase.getMenuItems());

    // 4. Cart retrieval from session
    const storedCart = localStorage.getItem('bekam_cart');
    if (storedCart) {
      setCart(JSON.parse(storedCart));
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
      localStorage.setItem('bekam_theme', 'dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bekam_theme', 'light');
    }
  };

  const handleAddToCart = (item: MenuItem, quantity: number, notes?: string) => {
    const updatedCart = [...cart];
    const matchIdx = updatedCart.findIndex(cartIt => cartIt.menuItem.id === item.id);

    if (matchIdx > -1) {
      updatedCart[matchIdx].quantity += quantity;
      if (notes) {
        updatedCart[matchIdx].notes = notes;
      }
    } else {
      updatedCart.push({ menuItem: item, quantity, notes });
    }

    setCart(updatedCart);
    localStorage.setItem('bekam_cart', JSON.stringify(updatedCart));
    setIsCartOpen(true); // Open the cart drawer immediately for great responsive feel
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    const updatedCart = cart.map(item => {
      if (item.menuItem.id === id) {
        const nextQ = item.quantity + delta;
        return nextQ > 0 ? { ...item, quantity: nextQ } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[];

    setCart(updatedCart);
    localStorage.setItem('bekam_cart', JSON.stringify(updatedCart));
  };

  const handleRemoveItem = (id: string) => {
    const filtered = cart.filter(item => item.menuItem.id !== id);
    setCart(filtered);
    localStorage.setItem('bekam_cart', JSON.stringify(filtered));
  };

  const handleApplyVoucher = (voucher: PromoVoucher | null) => {
    setAppliedVoucher(voucher);
  };

  const handlePlaceOrderSuccess = (orderId: string) => {
    // Empty the cart
    setCart([]);
    localStorage.removeItem('bekam_cart');
    setAppliedVoucher(null);
    
    // Set active order focus trigger
    setActiveOrderId(orderId);
    
    // Route to live Tracking status tab
    setActiveTab('tracking');
  };

  const handleReviewsUpdated = () => {
    // Reload menu items which recalculates ratings
    setMenuItems(MockDatabase.getMenuItems());
  };

  const handleMenuUpdated = () => {
    setMenuItems(MockDatabase.getMenuItems());
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 flex flex-col justify-between font-sans">
      
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        cart={cart}
        setIsCartOpen={setIsCartOpen}
        onOpenAuth={() => setIsAuthOpen(true)}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      <main className="flex-1">
        
        {/* TAB 1: LANDING PAGE & HOMEPAGE ELEMENT */}
        {activeTab === 'beranda' && (
          <div className="space-y-16 pb-16" id="homepage-root">
            
            {/* HERO SECTION with top-down generative backdrop */}
            <div className="relative overflow-hidden bg-slate-950 text-white" id="hero-banner">
              {/* Back photo background */}
              <div className="absolute inset-0">
                <img
                  src="/src/assets/images/hero_food_banner_1779785934308.png"
                  alt="Indonesian feast banner"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/55 to-transparent" />
              </div>

              {/* Main Content Info */}
              <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32 flex flex-col items-center text-center">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500/25 to-rose-500/25 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-orange-400 ring-1 ring-orange-500/20 mb-4 animate-pulse shadow-md shadow-orange-500/10">
                    <Sparkles className="h-3.5 w-3.5 text-rose-400" /> Sajian Rempah Premium Autentik
                  </span>
                </motion.div>

                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="font-sans text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-white max-w-4xl leading-tight"
                >
                  Kenikmatan <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400">Khas Nusantara</span> langsung di Meja Anda.
                </motion.h1>

                <p className="mt-6 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-350">
                  Dari resep legendaris Nasi Goreng Jawa, Sate Ayam premium, hingga Rendang 8 jam Padang asli. Pesan segar instan untuk kenyamanan keluarga Anda.
                </p>

                {/* Primary CTA button */}
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-7 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-xl shadow-orange-500/30 hover:from-orange-600 hover:to-rose-600 hover:shadow-orange-600/40 transform active:scale-95 duration-205 cursor-pointer flex items-center gap-2"
                  >
                    Order Sekarang <ArrowRight className="h-4 w-4" />
                  </button>

                  <a
                    href="#promo-vouchers-visual"
                    className="rounded-xl border border-white/40 bg-white/10 px-7 py-4 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md hover:bg-white/20 transition duration-200"
                  >
                    Lihat Diskon Hari Ini 🏷️
                  </a>
                </div>
              </div>
            </div>

            {/* INTEGRATED MARKETING VALUE STATS */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" id="marketing-highlights">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="rounded-3xl border border-slate-150 bg-white p-6 shadow-md shadow-slate-200/40 flex items-start gap-4 dark:border-slate-800 dark:bg-slate-900">
                  <span className="rounded-2xl bg-orange-500/10 p-3 text-orange-500 dark:bg-orange-500/20">
                    <Truck className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight text-slate-800 dark:text-slate-100">Delivery Super Cepat</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 uppercase font-medium tracking-wide leading-relaxed">Driver resmi kami menjamin kualitas masakan tetap panas & fresh sampai di rumah.</p>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-150 bg-white p-6 shadow-md shadow-slate-200/40 flex items-start gap-4 dark:border-slate-800 dark:bg-slate-900">
                  <span className="rounded-2xl bg-rose-550/10 p-3 text-rose-500 dark:bg-rose-500/20">
                    <Award className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight text-slate-800 dark:text-slate-100">Chef Bahan 100% Organik</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 uppercase font-medium tracking-wide leading-relaxed">No MSG berlebihan, bersertifikasi Halal murni dari Majelis Ulama Indonesia.</p>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-150 bg-white p-6 shadow-md shadow-slate-200/40 flex items-start gap-4 dark:border-slate-800 dark:bg-slate-900">
                  <span className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-500 dark:bg-emerald-500/20">
                    <ShieldCheck className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight text-slate-800 dark:text-slate-100">Lacak Alur Realtime</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 uppercase font-medium tracking-wide leading-relaxed">Live status order koki di dapur, hingga kurir berada di Google maps jalan raya.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTIVE PROMO VOUCHERS CARDS SECTION */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4" id="promo-vouchers-visual">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold font-sans text-slate-900 dark:text-slate-100">Kupon Promo & Diskon Hari Ini 🏷️</h3>
                  <p className="text-xs text-slate-500 mt-1">Salin kode ini dan dapatkan diskon maut di halaman keranjang!</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {MockDatabase.getVouchers().map((vo) => (
                  <div 
                    key={vo.code} 
                    className="relative overflow-hidden rounded-3xl border border-dashed border-orange-300 bg-gradient-to-br from-orange-500/5 to-rose-500/5 p-6 shadow-md dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="rounded bg-gradient-to-r from-orange-500 to-rose-500 px-3 py-1 text-xs font-black font-mono tracking-wider text-white shadow-sm shadow-orange-500/20">
                          {vo.code}
                        </span>
                        <h4 className="mt-4 font-extrabold text-sm text-slate-850 dark:text-slate-100 leading-snug">
                          {vo.description}
                        </h4>
                        <span className="block mt-1 text-[10px] text-slate-400 font-mono">Min. Belanja: {formatRupiah(vo.minPurchase)}</span>
                      </div>
                      
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(vo.code);
                          alert(`Kode kupon "${vo.code}" berhasil disalin!`);
                        }}
                        className="rounded-xl border border-orange-300 bg-white hover:border-orange-500 dark:bg-slate-800 dark:border-slate-700 hover:text-orange-500 px-3 py-1.5 text-[10px] font-bold shadow-md transition duration-200 cursor-pointer"
                        title="Salin Code"
                      >
                        Salin
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* POPULAR DISHES PORTION */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4" id="favorite-dishes-carousel">
              <div className="mb-6 text-center sm:text-left">
                <h3 className="text-lg font-extrabold font-sans flex items-center gap-1.5 justify-center sm:justify-start">
                  <Star className="h-5 w-5 fill-orange-500 stroke-none" /> Menu Paling Favorit Minggu Ini
                </h3>
                <p className="text-xs text-slate-500 mt-1">Ribuan porsi terjual! Hidangan teratas dengan ulasan bintang lima.</p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {menuItems.slice(0, 3).map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => {
                      setActiveTab('menu');
                    }}
                    className="group relative overflow-hidden rounded-3xl border border-slate-150 bg-white shadow-sm hover:shadow-xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between cursor-pointer"
                  >
                    <div className="h-52 overflow-hidden relative">
                      <img src={item.image} alt={item.name} referrerPolicy="no-referrer" className="h-full w-full object-cover group-hover:scale-105 duration-300" />
                      <span className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded text-[9px] font-black uppercase text-white tracking-wide">
                        {item.category.toUpperCase()}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1 text-xs text-orange-500 font-bold">
                            <Star className="h-3.5 w-3.5 fill-orange-500 stroke-none" /> {item.rating} ({item.ratingCount} Ulasan)
                          </span>
                        </div>
                        <h4 className="font-bold text-sm mt-2 text-slate-800 dark:text-slate-100">{item.name}</h4>
                        <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mt-1 line-clamp-2">{item.description}</p>
                      </div>

                      <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-center">
                        <span className="text-orange-500 text-sm font-black font-mono">{formatRupiah(item.price)}</span>
                        <span className="text-[10px] font-bold text-orange-400">Order Sekarang →</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CUSTOMER PENGALAMAN TESTIMONY */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4" id="customer-opinions">
              <div className="text-center mb-10">
                <span className="text-xs uppercase font-extrabold text-orange-500 tracking-widest">Testimonial</span>
                <h3 className="mt-1 text-2xl font-sans font-black tracking-tight text-slate-900 dark:text-slate-100">Mengapa Mereka Menyukai Bebek Ayam (BEKAM)?</h3>
                <p className="text-slate-500 text-xs mt-1.5">Simak kesan dan kepuasan kuliner para pelanggan setia Bebek Ayam (BEKAM).</p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: 'Rina Kusuma', role: 'Pegawai Swasta Jakarta', text: 'Sangat praktis kalau kelaparan malam hari kerja lembur di kantor. Sate Maduranya masih hangat mengepul saat diserahkan kurir! 🍢', rating: 5 },
                  { name: 'Doni Pratama', role: 'Keluarga Bahagia', text: 'Pilihan pas buat makan siang keluarga besar di hari Minggu. Suka sekali dengan Rendang Padangnya yang luar biasa lembut, bumbunya hitam kental.', rating: 5 },
                  { name: 'Siti Sarah', role: 'Mahasiswa', text: 'Es Teh Melati Jumbonya segar parah dan murah! Terbantu sekali dengan diskon kupon diskon50, tagihan belanja saya langsung hemat banyak.', rating: 5 }
                ].map((test, index) => (
                  <div key={index} className="rounded-3xl border border-slate-150 bg-white p-6 shadow-md shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
                    <div>
                      <div className="flex gap-1">
                        {Array.from({ length: test.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-orange-500 stroke-none animate-pulse" />
                        ))}
                      </div>
                      <p className="text-slate-655 dark:text-slate-300 text-xs italic leading-relaxed mt-4">"{test.text}"</p>
                    </div>

                    <div className="mt-6 border-t border-slate-100 dark:border-slate-85 pt-4 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-xs font-bold font-mono text-white flex items-center justify-center uppercase">{test.name.charAt(0)}</div>
                      <div>
                        <span className="font-bold text-xs block text-slate-800 dark:text-slate-100">{test.name}</span>
                        <span className="text-[10px] text-slate-400 block">{test.role}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: MENU CATALOG FOR SHOPPING */}
        {activeTab === 'menu' && (
          <MenuSection
            onAddToCart={handleAddToCart}
            menuItems={menuItems}
            onReviewsUpdated={handleReviewsUpdated}
          />
        )}

        {/* TAB 3: CHECKOUT TERMINAL FOR PAYMENTS */}
        {activeTab === 'checkout' && (
          <CheckoutSection
            cart={cart}
            appliedVoucher={appliedVoucher}
            currentUser={currentUser}
            setCurrentUser={setCurrentUser}
            onPlaceOrderSuccess={handlePlaceOrderSuccess}
            onCancelCheckout={() => setActiveTab('menu')}
          />
        )}

        {/* TAB 4: REALTIME DELIVERY & PROGRESS TRACKING */}
        {activeTab === 'tracking' && (
          <OrderTracking
            currentUserEmail={currentUser?.email || 'bogarfoundation998@gmail.com'}
            activeOrderId={activeOrderId}
            onReviewsUpdated={handleReviewsUpdated}
          />
        )}

        {/* TAB 5: RESTAURANT ADMINISTRATOR PANEL */}
        {activeTab === 'admin' && currentUser?.role === 'admin' && (
          <AdminDashboard
            onMenuUpdated={handleMenuUpdated}
            onVouchersUpdated={handleReviewsUpdated}
          />
        )}

      </main>

      {/* Persistent Footer with human branding labels (strictly anti-slop!) */}
      <footer className="border-t border-slate-200 bg-white py-12 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            
            {/* Logo */}
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-rose-500 text-base">Bebek Ayam (BEKAM)</span>
              <span className="text-[10px] text-slate-400">• Cita Rasa Autentik Nusantara</span>
            </div>

            {/* Links */}
            <div className="flex gap-4 text-slate-450">
              <button onClick={() => setActiveTab('beranda')} className="hover:text-orange-500 hover:underline">Beranda</button>
              <button onClick={() => setActiveTab('menu')} className="hover:text-orange-500 hover:underline">Menu Pilihan</button>
              <button onClick={() => setActiveTab('tracking')} className="hover:text-orange-500 hover:underline">Tracking Pesanan</button>
              <button onClick={() => setIsAuthOpen(true)} className="hover:text-orange-500 hover:underline">Kelola Akun</button>
            </div>

            {/* Copyright */}
            <p className="text-[10px] text-neutral-400 font-mono">
              © {new Date().getFullYear()} Bebek Ayam (BEKAM) Ltd. Semua Hak Dilindungi.
            </p>

          </div>
        </div>
      </footer>

      {/* Floating Interactive Chat Bubble widget */}
      <LiveChat />

      {/* Authentications overlays Dialog popups */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          // Auto route depending on user role
          if (user.role === 'admin') {
            setActiveTab('admin');
          }
        }}
      />

      {/* Shopping Cart Slider drawer overlay */}
      <CartSection
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        appliedVoucher={appliedVoucher}
        onApplyVoucher={handleApplyVoucher}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setActiveTab('checkout');
        }}
        onOpenAuth={() => {
          setIsCartOpen(false);
          setIsAuthOpen(true);
        }}
        isLoggedIn={!!currentUser}
      />

    </div>
  );
}
