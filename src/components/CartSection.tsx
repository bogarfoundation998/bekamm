import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ShoppingBag, Plus, Minus, Trash2, Ticket, Sparkles, MoveRight, Receipt
} from 'lucide-react';
import { CartItem, PromoVoucher } from '../types';
import { MockDatabase } from '../data';

interface CartSectionProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  appliedVoucher: PromoVoucher | null;
  onApplyVoucher: (voucher: PromoVoucher | null) => void;
  onProceedToCheckout: () => void;
  onOpenAuth: () => void;
  isLoggedIn: boolean;
}

export default function CartSection({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  appliedVoucher,
  onApplyVoucher,
  onProceedToCheckout,
  onOpenAuth,
  isLoggedIn
}: CartSectionProps) {
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherError, setVoucherError] = useState('');
  const [voucherSuccess, setVoucherSuccess] = useState('');

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  const deliveryFee = 10000; // default standard

  // Calculate discount based on voucher type
  let discountApplied = 0;
  if (appliedVoucher) {
    if (subtotal >= appliedVoucher.minPurchase) {
      if (appliedVoucher.discountType === 'percentage') {
        discountApplied = (subtotal * appliedVoucher.value) / 100;
        // Limit max discount
        if (appliedVoucher.code === 'DISKON50') {
          discountApplied = Math.min(discountApplied, 25000); // capped at 25.000 for realistic safety
        }
      } else {
        discountApplied = appliedVoucher.value;
      }
    }
  }

  const finalTotal = subtotal - discountApplied + (subtotal > 0 ? deliveryFee : 0);

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherError('');
    setVoucherSuccess('');

    if (!voucherCode.trim()) {
      onApplyVoucher(null);
      return;
    }

    const availableVouchers = MockDatabase.getVouchers();
    const cleanCode = voucherCode.trim().toUpperCase();
    const match = availableVouchers.find(v => v.code === cleanCode);

    if (!match) {
      setVoucherError('Kode voucher tidak valid! Coba "DISKON50" ato "HEMAT20K"');
      onApplyVoucher(null);
      return;
    }

    if (subtotal < match.minPurchase) {
      setVoucherError(`Min. pembelian untuk kode ini adalah Rp ${match.minPurchase.toLocaleString('id-ID')}`);
      onApplyVoucher(null);
      return;
    }

    onApplyVoucher(match);
    setVoucherSuccess(`Horee! Kupon ${match.code} berhasil dipasang.`);
  };

  const handleRemoveVoucher = () => {
    onApplyVoucher(null);
    setVoucherCode('');
    setVoucherSuccess('');
    setVoucherError('');
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end" id="cart-drawer-overlay">
        
        {/* Backdrop overlay background */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-neutral-950"
        />

        {/* Sliding Drawer container Panel */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'tween', duration: 0.3 }}
          className="relative flex h-full w-full max-w-md flex-col bg-white text-neutral-900 shadow-2xl dark:bg-neutral-900 dark:text-neutral-50"
          id="cart-drawer-card"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800 bg-slate-50/15">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold">
                <ShoppingBag className="h-4.5 w-4.5" />
              </span>
              <h3 className="text-sm font-extrabold font-sans text-slate-800 dark:text-slate-105">Ready-to-Eat Cart</h3>
              <span className="rounded-full bg-orange-500/10 px-2.5 py-1 text-[10px] font-black uppercase text-orange-550 dark:bg-orange-950/40 dark:text-orange-450 animate-pulse">
                {cart.length} Pesanan
              </span>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart items list section */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4" id="cart-items-scroller">
            {cart.length === 0 ? (
              <div className="my-20 text-center" id="cart-empty-visual">
                <span className="text-5xl block animate-bounce mb-4">🛒</span>
                <h4 className="font-extrabold text-slate-700 dark:text-slate-350 text-sm">Keranjang Anda Masih Kosong</h4>
                <p className="mx-auto mt-2 max-w-xs text-xs text-slate-400 font-medium">
                  Yuk, jelajahi ribuan masakan lezat nusantara terbaru kami dan masukkan hidangan favorit ke sini!
                </p>
                <button
                  onClick={onClose}
                  className="mt-6 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-2.5 text-xs font-extrabold text-white hover:from-orange-600 hover:to-rose-600 shadow-md shadow-orange-500/15 cursor-pointer"
                >
                  Belanja Sekarang
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.menuItem.id}
                  className="flex items-center gap-4 rounded-xl border border-slate-100 p-3.5 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-950/10 hover:border-orange-500 dark:hover:border-orange-500/45 transition duration-200"
                >
                  <img
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  
                  <div className="flex-1">
                    <h4 className="text-xs font-bold line-clamp-1 text-slate-800 dark:text-slate-200">{item.menuItem.name}</h4>
                    <span className="text-[10px] text-orange-500 font-bold">{formatRupiah(item.menuItem.price)}</span>
                    
                    {/* Quantity Modifier controls */}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-1 bg-white border border-slate-150 rounded-lg p-0.5 dark:border-slate-700 dark:bg-slate-800">
                        <button
                          onClick={() => onUpdateQuantity(item.menuItem.id, -1)}
                          className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-[11px] font-bold font-mono">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.menuItem.id, 1)}
                          className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Remove entire line */}
                      <button
                        onClick={() => onRemoveItem(item.menuItem.id)}
                        className="rounded-md p-1 text-slate-400 hover:text-red-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* Vouchers and Bill breakdown area */}
          {cart.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50 p-5 dark:border-slate-800/80 dark:bg-slate-950/50" id="cart-summary-panel">
              
              {/* Promo input field */}
              <form onSubmit={handleApplyVoucher} className="mb-4" id="promo-voucher-form">
                <div className="flex items-center gap-1.5 mb-2">
                  <Ticket className="h-3.5 w-3.5 text-orange-500" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-150">Gunakan Voucher Belanja</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={!!appliedVoucher}
                    placeholder="Contoh: DISKON50, HEMAT20K"
                    value={voucherCode}
                    onChange={(e) => {
                      setVoucherCode(e.target.value);
                      setVoucherError('');
                    }}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                  {appliedVoucher ? (
                    <button
                      type="button"
                      onClick={handleRemoveVoucher}
                      className="rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white hover:bg-red-600 shadow-sm cursor-pointer"
                    >
                      Batal
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 transition shadow-sm cursor-pointer"
                    >
                      Pasang
                    </button>
                  )}
                </div>

                {voucherError && (
                  <p className="mt-1.5 text-[10px] text-red-500 font-medium">{voucherError}</p>
                )}
                {voucherSuccess && (
                  <p className="mt-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                    <Sparkles className="h-3 w-3 animate-bounce" /> {voucherSuccess}
                  </p>
                )}
              </form>

              {/* Pricing breakdown receipts */}
              <div className="space-y-2 border-t border-slate-200/50 pt-3 text-xs dark:border-slate-800" id="bill-recipe">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Subtotal Belanja</span>
                  <span className="font-mono">{formatRupiah(subtotal)}</span>
                </div>
                
                {appliedVoucher && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Diskon Kupon ({appliedVoucher.code})</span>
                    <span className="font-mono">-{formatRupiah(discountApplied)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Ongkir Delivery (Flat)</span>
                  <span className="font-mono">{formatRupiah(deliveryFee)}</span>
                </div>

                <div className="flex justify-between border-t border-slate-200/60 pt-2 text-sm font-black dark:border-slate-800">
                  <span>Total Tagihan</span>
                  <span className="text-orange-500 font-mono text-base">{formatRupiah(finalTotal)}</span>
                </div>
              </div>

              {/* Checkout proceed button */}
              <div className="mt-5" id="checkout-action-row">
                {isLoggedIn ? (
                  <button
                    onClick={() => {
                      onProceedToCheckout();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/20 hover:from-orange-600 hover:to-rose-600 cursor-pointer transform active:scale-95 transition duration-155"
                  >
                    Lanjut ke Pembayaran <MoveRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onOpenAuth();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg hover:bg-red-600 cursor-pointer"
                  >
                    Masuk Akun Untuk Membeli <X className="h-4 w-4" />
                  </button>
                )}
              </div>

            </div>
          )}

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
