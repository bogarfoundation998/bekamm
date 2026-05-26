import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';
import { MockDatabase, INITIAL_USER, INITIAL_ADMIN } from '../data';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [initialBalance, setInitialBalance] = useState('250000');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleLogin = () => {
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      // Simulate Google Auth
      const googleUser: UserProfile = {
        email: 'bogarfoundation998@gmail.com',
        name: 'Pelanggan Setia BEKAM',
        role: 'user',
        addresses: ['Jl. Sudirman No. 45, Kebayoran Baru, Jakarta Selatan'],
        balance: 250000
      };
      MockDatabase.saveActiveUser(googleUser);
      onLoginSuccess(googleUser);
      onClose();
    }, 1200);
  };

  const handleAdminQuickLogin = () => {
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      const adminUser = INITIAL_ADMIN;
      MockDatabase.saveActiveUser(adminUser);
      onLoginSuccess(adminUser);
      onClose();
    }, 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Email wajib diisi!');
      return;
    }

    setLoading(true);
    setError('');

    setTimeout(() => {
      setLoading(false);
      if (isRegisterMode) {
        if (!name) {
          setError('Nama wajib diisi untuk pendaftaran!');
          return;
        }
        const newUser: UserProfile = {
          email: email.trim().toLowerCase(),
          name: name,
          role: email.toLowerCase().includes('admin') ? 'admin' : 'user',
          addresses: address ? [address] : ['Jl. Kebenaran Raya No. 10, Jakarta'],
          balance: Number(initialBalance) || 100000
        };
        MockDatabase.saveActiveUser(newUser);
        onLoginSuccess(newUser);
      } else {
        // Simple login lookup - default or existing
        const registered = MockDatabase.getActiveUser();
        if (registered && registered.email === email.trim().toLowerCase()) {
          onLoginSuccess(registered);
        } else if (email.trim().toLowerCase() === 'admin@bekam.com') {
          onLoginSuccess(INITIAL_ADMIN);
          MockDatabase.saveActiveUser(INITIAL_ADMIN);
        } else {
          // Auto create user for convenience (classic seamless login)
          const autoUser: UserProfile = {
            email: email.trim().toLowerCase(),
            name: email.split('@')[0].toUpperCase(),
            role: 'user',
            addresses: ['Jl. Sudirman No. 45, Kebayoran Baru, Jakarta'],
            balance: 150000
          };
          MockDatabase.saveActiveUser(autoUser);
          onLoginSuccess(autoUser);
        }
      }
      onClose();
    }, 1000);
  };

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        id="auth-modal-overlay"
      >
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-neutral-950"
          id="auth-modal-backdrop"
        />

        {/* Modal content */}
        <motion.div
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl dark:bg-neutral-900 dark:text-neutral-50"
          id="auth-modal-card"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            id="auth-modal-close"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="mb-6 mt-2 text-center" id="auth-header">
            <h3 className="text-2xl font-bold font-sans tracking-tight text-neutral-900 dark:text-neutral-50">
              {isRegisterMode ? 'Selamat Datang di BEKAM' : 'Masuk ke Akun Anda'}
            </h3>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {isRegisterMode 
                ? 'Daftar sekarang untuk memesan hidangan terbaik' 
                : 'Nikmati ribuan menu kuliner nusantara terlezat'}
            </p>
          </div>

          {/* Quick Logins for Testing */}
          <div className="mb-5 rounded-xl border border-dashed border-orange-300 bg-orange-500/5 p-4 dark:border-orange-900 dark:bg-orange-950/20" id="quick-login-banner">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-orange-500 dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" /> Demo Login Cepat (Tanpa Ribet)
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm border border-slate-200 hover:border-orange-500 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:border-orange-600"
                id="quick-google-btn"
              >
                Pelanggan (Rp 250k)
              </button>
              <button
                type="button"
                onClick={handleAdminQuickLogin}
                className="rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm border border-transparent hover:from-orange-600 hover:to-rose-600 transition duration-155"
                id="quick-admin-btn"
              >
                Admin (Resto Manager)
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" id="auth-form">
            {error && (
              <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-950/30 dark:text-rose-400" id="auth-error">
                {error}
              </div>
            )}

            {isRegisterMode && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Nama Lengkap</label>
                <input
                  type="text"
                  placeholder="Contoh: Andi Wijaya"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-800"
                  id="auth-input-name"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Alamat Email</label>
              <input
                type="email"
                placeholder="Contoh: andi@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 dark:border-slate-705 dark:bg-slate-800"
                id="auth-input-email"
                required
              />
            </div>

            {isRegisterMode && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Alamat Antar Default</label>
                  <input
                    type="text"
                    placeholder="Contoh: Jl. Menteng Indah No. 22"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 dark:border-slate-705 dark:bg-slate-800"
                    id="auth-input-address"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Isi Saldo E-Wallet Awal (Rp)</label>
                  <input
                    type="number"
                    placeholder="Contoh: 250000"
                    value={initialBalance}
                    onChange={(e) => setInitialBalance(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 dark:border-slate-705 dark:bg-slate-800"
                    id="auth-input-balance"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/15 hover:from-orange-600 hover:to-rose-600 disabled:opacity-50 cursor-pointer transform active:scale-95 transition"
              id="auth-submit-btn"
            >
              {loading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : isRegisterMode ? (
                <>
                  <UserPlus className="h-4 w-4" /> Daftar Sekarang
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" /> Masuk Akun
                </>
              )}
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center dark:border-slate-800" id="auth-footer-toggle">
            <button
              onClick={() => setIsRegisterMode(!isRegisterMode)}
              className="text-xs font-bold text-orange-500 hover:underline dark:text-orange-400 cursor-pointer"
              id="auth-mode-toggle-btn"
            >
              {isRegisterMode 
                ? 'Sudah punya akun? Masuk di sini' 
                : 'Belum punya akun? Daftar gratis di sini'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
