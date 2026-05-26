import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  MapPin, Check, Wallet, Landmark, Truck, ShoppingBag, 
  ArrowLeft, CreditCard, MessageSquare, Plus, AlertCircle, ShoppingCart
} from 'lucide-react';
import { CartItem, PromoVoucher, UserProfile, Order } from '../types';
import { MockDatabase } from '../data';

interface CheckoutSectionProps {
  cart: CartItem[];
  appliedVoucher: PromoVoucher | null;
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  onPlaceOrderSuccess: (orderId: string) => void;
  onCancelCheckout: () => void;
}

export default function CheckoutSection({
  cart,
  appliedVoucher,
  currentUser,
  setCurrentUser,
  onPlaceOrderSuccess,
  onCancelCheckout
}: CheckoutSectionProps) {
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [newAddressInput, setNewAddressInput] = useState('');
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'e-wallet' | 'cod' | 'credit-card'>('e-wallet');
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  if (!currentUser) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  const deliveryFee = deliveryMethod === 'delivery' ? 10000 : 0;

  // Apply Voucher Discount logic
  let discountApplied = 0;
  if (appliedVoucher && subtotal >= appliedVoucher.minPurchase) {
    if (appliedVoucher.discountType === 'percentage') {
      discountApplied = (subtotal * appliedVoucher.value) / 100;
      if (appliedVoucher.code === 'DISKON50') {
        discountApplied = Math.min(discountApplied, 25000); // capped max discount
      }
    } else {
      discountApplied = appliedVoucher.value;
    }
  }

  const finalTotal = subtotal - discountApplied + deliveryFee;

  // Add Address directly to profile database
  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressInput.trim()) return;

    const updatedAddresses = [...currentUser.addresses, newAddressInput.trim()];
    const updatedUser = { ...currentUser, addresses: updatedAddresses };
    
    setCurrentUser(updatedUser);
    MockDatabase.saveActiveUser(updatedUser);
    
    setSelectedAddressIndex(updatedAddresses.length - 1);
    setNewAddressInput('');
    setIsAddingAddress(false);
  };

  // Submit Order and execute database updates
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (cart.length === 0) {
      setCheckoutError('Keranjang Anda kosong! Silakan tambahkan makanan terlebih dahulu.');
      return;
    }

    if (deliveryMethod === 'delivery' && currentUser.addresses.length === 0) {
      setCheckoutError('Mohon isi atau pilih alamat pengantaran Anda!');
      return;
    }

    // Verify balance if paying via e-wallet
    if (paymentMethod === 'e-wallet') {
      if (currentUser.balance < finalTotal) {
        setCheckoutError(
          `Saldo E-Wallet Anda tidak mencukupi untuk pesanan ini! Saldo Anda: Rp ${currentUser.balance.toLocaleString('id-ID')} (Dibutuhkan: Rp ${finalTotal.toLocaleString('id-ID')}). Silakan lakukan Top Up instan di bar navigasi atas!`
        );
        return;
      }
    }

    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);

      // Execute payment balance subtraction if applicable
      if (paymentMethod === 'e-wallet') {
        const updatedUser = { ...currentUser, balance: currentUser.balance - finalTotal };
        setCurrentUser(updatedUser);
        MockDatabase.saveActiveUser(updatedUser);
      }

      // Pre-assigned delivery driver names
      const drivers = ['Rahmat Hidayat', 'Arie Wibowo', 'Joko Susilo', 'Dimas Prasetyo'];
      const randomDriver = drivers[Math.floor(Math.random() * drivers.length)];

      // Construct Order Object
      const newOrder: Order = {
        id: `RR-${Math.floor(100000 + Math.random() * 900000)}`,
        userEmail: currentUser.email,
        userName: currentUser.name,
        items: [...cart],
        subtotal: subtotal,
        discountApplied: discountApplied,
        deliveryFee: deliveryFee,
        finalPrice: finalTotal,
        deliveryMethod: deliveryMethod,
        paymentMethod: paymentMethod,
        address: deliveryMethod === 'delivery' ? currentUser.addresses[selectedAddressIndex] : 'Ambil di Toko (Bebek Ayam BEKAM)',
        notes: orderNotes.trim() || undefined,
        status: 'pending', // default starting tracking step
        orderDate: new Date().toISOString(),
        driverName: deliveryMethod === 'delivery' ? randomDriver : undefined
      };

      // Add to database
      MockDatabase.addOrder(newOrder);

      // Trigger SUCCESS Callback in App.tsx
      onPlaceOrderSuccess(newOrder.id);
    }, 1500);
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="py-10 dark:text-neutral-50" id="checkout-container">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        
        {/* TOP BACK BUTTON */}
        <button
          onClick={onCancelCheckout}
          className="mb-6 flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-orange-500 dark:text-slate-400 dark:hover:text-orange-400 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Pembelanjaan
        </button>

        <h2 className="text-2xl font-black font-sans tracking-tight mb-8">
          Selesaikan Pesanan Anda 🍽️
        </h2>

        {checkoutError && (
          <div className="mb-6 rounded-xl bg-orange-50 border border-orange-200 p-4 text-xs text-orange-700 flex items-start gap-2.5 dark:bg-orange-950/20 dark:border-orange-900 dark:text-orange-400">
            <AlertCircle className="h-5 w-5 shrink-0 text-orange-500" />
            <p className="font-semibold leading-relaxed">{checkoutError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          
          {/* LEFT SIDE FORM inputs */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. METODE PENGIRIMAN */}
            <div className="rounded-2xl border border-slate-150 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900" id="delivery-method-card">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4">
                1. Metode Layanan
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition cursor-pointer ${
                    deliveryMethod === 'delivery'
                      ? 'border-orange-500 bg-orange-500/10 text-orange-550 dark:border-orange-500 dark:text-orange-400'
                      : 'border-slate-100 hover:border-slate-300 dark:border-slate-800'
                  }`}
                >
                  <Truck className="h-6 w-6 text-orange-500" />
                  <span className="text-xs font-bold">Kirim ke Alamat</span>
                  <span className="text-[10px] text-slate-400">Ongkir Rp 10.000</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition cursor-pointer ${
                    deliveryMethod === 'pickup'
                      ? 'border-orange-500 bg-orange-500/10 text-orange-550 dark:border-orange-500 dark:text-orange-400'
                      : 'border-slate-100 hover:border-slate-300 dark:border-slate-800'
                  }`}
                >
                  <ShoppingBag className="h-6 w-6 text-orange-500" />
                  <span className="text-xs font-bold">Ambil Sendiri di Resto</span>
                  <span className="text-[10px] text-slate-400">Bebas Ongkir (Rp 0)</span>
                </button>
              </div>
            </div>

            {/* 2. ALAMAT PENGANTARAN (Only if delivery) */}
            {deliveryMethod === 'delivery' && (
              <div className="rounded-2xl border border-slate-150 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900" id="address-selection-card">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>2. Alamat Pengiriman</span>
                  
                  <button
                    onClick={() => setIsAddingAddress(!isAddingAddress)}
                    className="flex items-center gap-1 text-[11px] font-bold text-orange-500 hover:underline hover:cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Tambah Alamat Baru
                  </button>
                </h3>

                {isAddingAddress && (
                  <form onSubmit={handleAddAddress} className="mb-4 rounded-xl border border-slate-100 p-3 bg-slate-50 dark:border-slate-800 dark:bg-slate-950" id="add-address-form">
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Ketik Alamat Lengkap Sesuai Google Maps</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Jl. Sudirman No 21, Blok B4, Jakbar"
                        value={newAddressInput}
                        onChange={(e) => setNewAddressInput(e.target.value)}
                        className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs outline-none dark:border-neutral-700 dark:bg-neutral-800"
                        id="new-address-input-element"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-orange-500 hover:bg-orange-600 px-3 py-1.5 text-xs font-bold text-white transition duration-200 cursor-pointer shadow-sm shadow-orange-500/15"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                )}

                {currentUser.addresses.length === 0 ? (
                  <p className="text-xs italic text-slate-400">Belum ada alamat pengiriman terdaftar. Mohon tambahkan alamat Anda lewat tombol di atas!</p>
                ) : (
                  <div className="space-y-2" id="addresses-radios">
                    {currentUser.addresses.map((addr, idx) => (
                      <div
                        key={idx}
                        onClick={() => setSelectedAddressIndex(idx)}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                          selectedAddressIndex === idx
                            ? 'border-orange-500 bg-orange-500/5'
                            : 'border-slate-100 hover:bg-slate-50/40 dark:border-slate-800 dark:hover:bg-slate-800/30'
                        }`}
                      >
                        <div className={`mt-0.5 rounded-full p-1 ${selectedAddressIndex === idx ? 'bg-orange-500 text-white' : 'border border-slate-300'}`}>
                          {selectedAddressIndex === idx ? <Check className="h-3 w-3" /> : <div className="h-3 w-3" />}
                        </div>
                        <div>
                          <p className="text-xs font-bold font-sans flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-orange-500" /> Alamat #{idx + 1}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{addr}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. METODE PEMBAYARAN */}
            <div className="rounded-2xl border border-slate-150 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900" id="payment-method-card">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4">
                3. Metode Pembayaran
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* BEKAM Pay E-Wallet */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('e-wallet')}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 transition cursor-pointer text-left ${
                    paymentMethod === 'e-wallet'
                      ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:border-orange-500 dark:text-orange-400'
                      : 'border-slate-100 hover:border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <Wallet className="h-5 w-5 text-orange-500 shrink-0" />
                  <div>
                    <span className="text-xs font-bold block">BEKAM Pay</span>
                    <span className="text-[9px] text-slate-400 block font-mono">Simulasi E-Wallet</span>
                  </div>
                </button>

                {/* COD */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 transition cursor-pointer text-left ${
                    paymentMethod === 'cod'
                      ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:border-orange-500 dark:text-orange-400'
                      : 'border-slate-100 hover:border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <Landmark className="h-5 w-5 text-orange-500 shrink-0" />
                  <div>
                    <span className="text-xs font-bold block">Bayar Di Tempat</span>
                    <span className="text-[9px] text-slate-400 block font-mono">Tunai / COD</span>
                  </div>
                </button>

                {/* Credit card simulation */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('credit-card')}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 transition cursor-pointer text-left ${
                    paymentMethod === 'credit-card'
                      ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:border-orange-500 dark:text-orange-400'
                      : 'border-slate-100 hover:border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-orange-500 shrink-0" />
                  <div>
                    <span className="text-xs font-bold block">Kartu Kredit</span>
                    <span className="text-[9px] text-slate-400 block font-mono">Promo CC Visa / MC</span>
                  </div>
                </button>
              </div>
            </div>

            {/* 4. CATATAN PESANAN */}
            <div className="rounded-2xl border border-slate-150 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900" id="order-notes-card">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-3 flex items-center gap-1">
                <MessageSquare className="h-4 w-4 text-slate-400" /> 4. Catatan Sendiri
              </h3>
              <textarea
                placeholder="Contoh: Sambal dipisah ya, kecap dibanyakin, atau pisangnya mau matang sekali..."
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs outline-none focus:bg-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 dark:bg-slate-800 dark:border-slate-700 dark:focus:bg-slate-900"
                id="notes-area-checkout"
              />
            </div>

          </div>

          {/* RIGHT SIDE RECEIPT STATS */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-150 bg-white p-5 shadow-md dark:border-slate-800 dark:bg-slate-900" id="checkout-receipt-panel">
              <h3 className="text-sm font-extrabold border-b border-slate-100 pb-3 flex items-center gap-1.5 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                <ShoppingCart className="h-4 w-4 text-orange-500" /> Rincian Belanja Anda
              </h3>

              {/* Items grid info */}
              <div className="mt-4 max-h-48 overflow-y-auto space-y-3 pr-1 border-b border-slate-100 pb-4 dark:border-slate-800" id="receipt-cart-items">
                {cart.map((item) => (
                  <div key={item.menuItem.id} className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-300 block max-w-44 truncate font-medium">
                      {item.menuItem.name} <span className="font-mono text-[10px] text-slate-400">x{item.quantity}</span>
                    </span>
                    <span className="font-bold font-mono text-slate-800 dark:text-slate-100">{formatRupiah(item.menuItem.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Receipt pricing layout */}
              <div className="mt-4 space-y-2 text-xs border-b border-slate-100 pb-4 dark:border-slate-800" id="receipt-pricing-rows">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal Makanan</span>
                  <span className="font-mono">{formatRupiah(subtotal)}</span>
                </div>

                {appliedVoucher && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                    <span>Voucher ({appliedVoucher.code})</span>
                    <span className="font-mono">-{formatRupiah(discountApplied)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-500">
                  <span>Biaya Pengantaran</span>
                  <span className="font-mono">{formatRupiah(deliveryFee)}</span>
                </div>
              </div>

              <div className="mt-4 flex justify-between items-center" id="receipt-grand-total">
                <span className="text-xs font-extrabold uppercase text-slate-500">Grand Total</span>
                <span className="text-xl font-black text-orange-500 font-mono">{formatRupiah(finalTotal)}</span>
              </div>

              {/* Payment terminal execute button */}
              <div className="mt-6" id="payment-submit-wrapper">
                <button
                  onClick={handleCheckoutSubmit}
                  disabled={submitting || cart.length === 0}
                  className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-xl shadow-orange-500/25 hover:from-orange-600 hover:to-rose-600 disabled:opacity-50 transition duration-200 transform active:scale-95 cursor-pointer"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Memproses Pembayaran...
                    </span>
                  ) : (
                    `BAYAR SEKARANG - ${formatRupiah(finalTotal)}`
                  )}
                </button>
              </div>

              {/* Secure transaction microcopy */}
              <p className="mt-3 text-[10px] text-neutral-400 text-center">
                🔒 Pembayaran Simulasi Aman. E-Wallet terintegrasi dan transaksi terenkripsi.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
