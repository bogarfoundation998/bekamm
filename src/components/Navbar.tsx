import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Sun, Moon, LogIn, LogOut, User, 
  Wallet, Sparkles, Plus, Settings, Compass, UtensilsCrossed, Home
} from 'lucide-react';
import { UserProfile, CartItem } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  cart: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  onOpenAuth: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  currentUser,
  setCurrentUser,
  cart,
  setIsCartOpen,
  onOpenAuth,
  theme,
  toggleTheme
}: NavbarProps) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('bekam_active_user');
    setProfileDropdownOpen(false);
    setActiveTab('beranda');
  };

  const handleTopUp = () => {
    if (!currentUser) return;
    const updated = { ...currentUser, balance: currentUser.balance + 50000 };
    setCurrentUser(updated);
    localStorage.setItem('bekam_active_user', JSON.stringify(updated));
    // Brief visual confirmation
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/60 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90 transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* LOGO BRAND */}
        <div 
          onClick={() => setActiveTab('beranda')} 
          className="flex cursor-pointer items-center gap-2.5"
          id="logo-container"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-lg font-bold text-white shadow-lg shadow-orange-500/20">
            🍳
          </span>
          <div>
            <span className="font-sans text-xl font-extrabold tracking-tight bg-gradient-to-r from-orange-500 via-orange-400 to-rose-450 bg-clip-text text-transparent dark:from-orange-400 dark:to-rose-400 flex items-center gap-1">
              Bebek Ayam
              <Sparkles className="h-4 w-4 text-rose-400 animate-pulse" />
            </span>
          </div>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium" id="nav-links">
          <button
            onClick={() => setActiveTab('beranda')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 transition-all cursor-pointer ${
              activeTab === 'beranda'
                ? 'bg-orange-500 text-white font-bold shadow-lg shadow-orange-500/25'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
            }`}
          >
            <Home className="h-4 w-4" /> Beranda
          </button>
          
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 transition-all cursor-pointer ${
              activeTab === 'menu'
                ? 'bg-orange-500 text-white font-bold shadow-lg shadow-orange-500/25'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" /> Daftar Menu
          </button>

          <button
            onClick={() => setActiveTab('tracking')}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 transition-all cursor-pointer ${
              activeTab === 'tracking'
                ? 'bg-orange-500 text-white font-bold shadow-lg shadow-orange-500/25'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
            }`}
          >
            <Compass className="h-4 w-4" /> Status Pesanan
          </button>

          {/* ADMIN LINK (only visible if admin) */}
          {currentUser?.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-rose-500 transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-rose-500 text-white font-bold shadow-lg shadow-rose-500/25'
                  : 'hover:bg-rose-50 dark:hover:bg-rose-950/20'
              }`}
            >
              <Settings className="h-4 w-4" /> Resto Admin
            </button>
          )}
        </nav>

        {/* RIGHT PANEL: ACTIONS, CART, USER & THEME */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 transition"
            title="Ganti Tema"
            id="theme-toggler"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>

          {/* Cart Icon */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 transition cursor-pointer"
            id="cart-trigger-btn"
          >
            <ShoppingBag className="h-5 w-5" />
            <AnimatePresence>
              {cartItemsCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white shadow-md shadow-orange-500/20"
                >
                  {cartItemsCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* E-Wallet Balance display (Only for registered user) */}
          {currentUser && currentUser.role === 'user' && (
            <div 
              className="hidden lg:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
              id="wallet-display"
            >
              <Wallet className="h-3.5 w-3.5 text-orange-500" />
              <span className="font-semibold">{formatRupiah(currentUser.balance)}</span>
              <button
                onClick={handleTopUp}
                title="Top up Rp 50.000 (Simulasi)"
                className="ml-1 rounded-full bg-orange-500 p-1 text-white hover:bg-orange-600"
                id="top-up-quick-btn"
              >
                <Plus className="h-2.5 w-2.5" />
              </button>
            </div>
          )}

          {/* Auth State Button */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 pr-2.5 hover:border-orange-500 dark:border-slate-700 dark:bg-slate-900 cursor-pointer"
                id="profile-dropdown-trigger"
              >
                <div className="h-7 w-7 rounded-full bg-orange-500 flex items-center justify-center font-bold text-white text-xs">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden leading-none max-w-20 truncate text-xs font-semibold text-slate-755 dark:text-slate-300 sm:inline-block">
                  {currentUser.name}
                </span>
              </button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {profileDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                    id="profile-dropdown-menu"
                  >
                    <div className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{currentUser.name}</p>
                      <p className="truncate font-mono">{currentUser.email}</p>
                      <span className="mt-1 inline-block rounded bg-orange-500/10 px-1.5 py-0.5 text-[9px] uppercase font-bold text-orange-500">
                        {currentUser.role === 'admin' ? 'Pemilik Restoran' : 'Pelanggan'}
                      </span>
                    </div>

                    {/* Mobile Only Links inside dropdown */}
                    <div className="block md:hidden border-b border-slate-100 py-1 dark:border-slate-800">
                      <button
                        onClick={() => { setActiveTab('beranda'); setProfileDropdownOpen(false); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Beranda
                      </button>
                      <button
                        onClick={() => { setActiveTab('menu'); setProfileDropdownOpen(false); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Daftar Menu
                      </button>
                      <button
                        onClick={() => { setActiveTab('tracking'); setProfileDropdownOpen(false); }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Status Pesanan
                      </button>
                      {currentUser?.role === 'admin' && (
                        <button
                          onClick={() => { setActiveTab('admin'); setProfileDropdownOpen(false); }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-955/20"
                        >
                          Resto Admin
                        </button>
                      )}
                    </div>

                    {currentUser.role === 'user' && (
                      <div className="border-b border-slate-100 p-2 dark:border-slate-800 lg:hidden">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-500">Saldo E-Wallet:</span>
                          <span className="text-slate-900 dark:text-slate-50">{formatRupiah(currentUser.balance)}</span>
                        </div>
                        <button
                          onClick={handleTopUp}
                          className="mt-1.5 flex w-full items-center justify-center gap-1 rounded bg-orange-500 py-1 text-[10px] font-bold text-white hover:bg-orange-600"
                        >
                          <Plus className="h-2.5 w-2.5" /> Top Up Rp 50.000
                        </button>
                      </div>
                    )}

                    <button
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20"
                      id="logout-btn"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Keluar Akun
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded-full bg-orange-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-orange-500/20 hover:bg-orange-600 transition duration-200 cursor-pointer"
              id="login-dialog-trigger"
            >
              <LogIn className="h-3.5 w-3.5" /> Masuk Akun
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
