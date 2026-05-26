import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, ShoppingBag, Users, Ticket, LayoutDashboard, Plus, Trash2, 
  RotateCcw, Sparkles, AlertCircle, Check, BadgeAlert, Utensils, PenTool, CheckCircle
} from 'lucide-react';
import { MenuItem, PromoVoucher, Order, OrderStatus, CategoryType } from '../types';
import { MockDatabase } from '../data';

interface AdminDashboardProps {
  onMenuUpdated: () => void;
  onVouchersUpdated: () => void;
}

export default function AdminDashboard({ onMenuUpdated, onVouchersUpdated }: AdminDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'menu' | 'vouchers' | 'users'>('orders');
  
  // Local active databases (reactive sync)
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [vouchers, setVouchers] = useState<PromoVoucher[]>([]);
  
  // New Product Form State
  const [newProductName, setNewProductName] = useState('');
  const [newProductDesc, setNewProductDesc] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductCategory, setNewProductCategory] = useState<CategoryType>('makanan');
  const [newProductImage, setNewProductImage] = useState('');
  const [newProductPrepTime, setNewProductPrepTime] = useState('10');
  
  // New Voucher Form State
  const [newVoucherCode, setNewVoucherCode] = useState('');
  const [newVoucherValue, setNewVoucherValue] = useState('');
  const [newVoucherMin, setNewVoucherMin] = useState('');
  const [newVoucherType, setNewVoucherType] = useState<'percentage' | 'fixed'>('percentage');

  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    reloadAllData();
  }, []);

  const reloadAllData = () => {
    setOrders(MockDatabase.getOrders());
    setMenuItems(MockDatabase.getMenuItems());
    setVouchers(MockDatabase.getVouchers());
  };

  // Change order status in admin DB
  const handleChangeOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    const allOrders = MockDatabase.getOrders();
    const updated = allOrders.map(o => {
      if (o.id === orderId) {
        return { ...o, status: nextStatus };
      }
      return o;
    });
    MockDatabase.saveOrders(updated);
    reloadAllData();
  };

  // Create Product Submit Handler
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!newProductName.trim() || !newProductDesc.trim() || !newProductPrice) {
      setFormError('Mohon isi semua field produk!');
      return;
    }

    const priceNum = Number(newProductPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('Harga menu harus berupa angka positif!');
      return;
    }

    // fallback image if left blank
    const imageFinal = newProductImage.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800';

    const newDish: MenuItem = {
      id: `menu-custom-${Date.now()}`,
      name: newProductName.trim(),
      description: newProductDesc.trim(),
      price: priceNum,
      category: newProductCategory,
      image: imageFinal,
      rating: 5.0, // default new item
      ratingCount: 0,
      isAvailable: true,
      preparationTime: Number(newProductPrepTime) || 10
    };

    const currentMenu = MockDatabase.getMenuItems();
    currentMenu.unshift(newDish);
    MockDatabase.saveMenuItems(currentMenu);

    // reset forms
    setNewProductName('');
    setNewProductDesc('');
    setNewProductPrice('');
    setNewProductImage('');
    setNewProductPrepTime('10');

    setFormSuccess(`Sukses! Hidangan "${newDish.name}" berhasil diunggah dan ditambahkan ke catalog menu pembeli!`);
    reloadAllData();
    onMenuUpdated(); // emit global state update

    setTimeout(() => setFormSuccess(''), 4000);
  };

  // Delete product
  const handleDeleteProduct = (id: string, name: string) => {
    if (!confirm(`Sakin ingin menghapus hidangan "${name}"?`)) return;
    const currentMenu = MockDatabase.getMenuItems();
    const filtered = currentMenu.filter(m => m.id !== id);
    MockDatabase.saveMenuItems(filtered);
    
    reloadAllData();
    onMenuUpdated();
  };

  // Add Voucher Submit Handler
  const handleAddVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const cleanCode = newVoucherCode.trim().toUpperCase();
    if (!cleanCode || !newVoucherValue || !newVoucherMin) {
      setFormError('Semua field kupon wajib diisi!');
      return;
    }

    const valueNum = Number(newVoucherValue);
    const minNum = Number(newVoucherMin);

    if (isNaN(valueNum) || valueNum <= 0) {
      setFormError('Nilai diskon kupon tidak valid!');
      return;
    }

    const description = newVoucherType === 'percentage'
      ? `Diskon ${valueNum}% dengan minimum belanja Rp ${minNum.toLocaleString('id-ID')}`
      : `Potongan langsung Rp ${valueNum.toLocaleString('id-ID')} min. belanja Rp ${minNum.toLocaleString('id-ID')}`;

    const newPromo: PromoVoucher = {
      code: cleanCode,
      discountType: newVoucherType,
      value: valueNum,
      minPurchase: minNum,
      description: description
    };

    const currentVouchers = MockDatabase.getVouchers();
    if (currentVouchers.some(v => v.code === cleanCode)) {
      setFormError('Kode voucher ini sudah digunakan! Buat kode lain.');
      return;
    }

    currentVouchers.push(newPromo);
    MockDatabase.saveVouchers(currentVouchers);

    // reset Form
    setNewVoucherCode('');
    setNewVoucherValue('');
    setNewVoucherMin('');

    setFormSuccess(`Sukses! Kode promo "${newPromo.code}" resmi diterbitkan.`);
    reloadAllData();
    onVouchersUpdated();

    setTimeout(() => setFormSuccess(''), 4000);
  };

  // Delete Voucher
  const handleDeleteVoucher = (code: string) => {
    const currentVouchers = MockDatabase.getVouchers();
    const filtered = currentVouchers.filter(v => v.code !== code);
    MockDatabase.saveVouchers(filtered);
    
    reloadAllData();
    onVouchersUpdated();
  };

  // Summary statistics metrics calculation
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + o.finalPrice, 0);

  const activeOrdersCount = orders.filter(o => ['pending', 'cooking', 'delivering'].includes(o.status)).length;
  const completedOrdersCount = orders.filter(o => o.status === 'completed').length;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="py-8 dark:text-neutral-50" id="admin-panel-container">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* BANNER HEADER */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="admin-header-row">
          <div>
            <span className="rounded-full bg-orange-500/10 px-3.5 py-1.5 text-xs font-bold text-orange-500 dark:bg-orange-950/40">
              Kanal Backoffice BEKAM
            </span>
            <h2 className="mt-2 text-2xl font-black font-sans tracking-tight flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <LayoutDashboard className="h-6 w-6 text-orange-500" /> Resto Administrator Control Panel
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Pantau laporan omset kasir, pesanan terbit dapur, resep menu, dan kode kampanye diskon.
            </p>
          </div>

          <button 
            onClick={reloadAllData}
            className="rounded-lg border border-slate-200 bg-white hover:border-orange-500 hover:text-orange-500 px-4 py-2 text-xs font-extrabold shadow-sm dark:bg-slate-800 dark:border-slate-700 cursor-pointer text-slate-600 dark:text-slate-350 transition duration-155"
          >
            Refreshed Database 🔄
          </button>
        </div>

        {/* 4 CARDS SUMMARY METRIC ROW */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8" id="admin-stats-grid">
          
          {/* RevenueCard */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Pendapatan (Lunas)</span>
                <p className="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400 mt-1.5">{formatRupiah(totalRevenue)}</p>
              </div>
              <span className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-950/30">
                <TrendingUp className="h-5 w-5" />
              </span>
            </div>
          </div>

          {/* Active orders */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Pesanan Aktif Dapur</span>
                <p className="text-xl font-mono font-black text-orange-500 mt-1.5">{activeOrdersCount} Order</p>
              </div>
              <span className="rounded-lg bg-orange-500/10 p-2.5 text-orange-500 dark:bg-orange-950/40">
                <ShoppingBag className="h-5 w-5 animate-pulse" />
              </span>
            </div>
          </div>

          {/* Completed Orders */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Selesai Dikirim</span>
                <p className="text-xl font-mono font-black text-slate-900 dark:text-slate-100 mt-1.5">{completedOrdersCount} Sukses</p>
              </div>
              <span className="rounded-lg bg-slate-50 p-2.5 text-slate-500 dark:bg-slate-850/40">
                <CheckCircle className="h-5 w-5" />
              </span>
            </div>
          </div>

          {/* Total menus listed */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Dapur Menu Catalog</span>
                <p className="text-xl font-mono font-black text-blue-500 mt-1.5">{menuItems.length} Kuliner</p>
              </div>
              <span className="rounded-lg bg-blue-50 p-2.5 text-blue-500 dark:bg-blue-950/30">
                <Utensils className="h-5 w-5" />
              </span>
            </div>
          </div>

        </div>

        {/* SUB TAB SELECTORS */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 mb-6 gap-2" id="admin-tabs-row">
          {[
            { id: 'orders', label: '🍳 Antrian Order Dapur', count: orders.length },
            { id: 'menu', label: '🍲 Kelola Menu Resep', count: menuItems.length },
            { id: 'vouchers', label: '🎟️ Kampanye Voucher', count: vouchers.length },
            { id: 'users', label: '👥 Pelanggan Terdaftar' }
          ].map((sub) => (
            <button
              key={sub.id}
              onClick={() => {
                setActiveSubTab(sub.id as any);
                setFormError('');
                setFormSuccess('');
              }}
              className={`pb-3.5 px-3 text-xs font-bold border-b-2 hover:text-orange-500 transition cursor-pointer ${
                activeSubTab === sub.id
                  ? 'border-orange-500 text-orange-500'
                  : 'border-transparent text-slate-500'
              }`}
            >
              {sub.label} {sub.count !== undefined && <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded-full text-slate-505 font-mono ml-1 dark:bg-slate-800">{sub.count}</span>}
            </button>
          ))}
        </div>

        {/* GLOBAL FORM FEEDBACK ALERTS */}
        {formError && (
          <div className="mb-5 rounded-xl bg-red-50 p-3.5 text-xs text-red-600 dark:bg-red-950/20 dark:text-red-400 flex items-center gap-1.5 font-semibold">
            <AlertCircle className="h-4 w-4" /> {formError}
          </div>
        )}
        {formSuccess && (
          <div className="mb-5 rounded-xl bg-green-50 p-3.5 text-xs text-green-700 dark:bg-green-950/20 dark:text-green-300 flex items-center gap-1.5 font-bold">
            <Sparkles className="h-4 w-4 animate-bounce" /> {formSuccess}
          </div>
        )}

        {/* TAB CONTROLLERS CONTENT */}
        <div id="admin-tabs-rendered-panel">
          
          {/* TAB 1: ORDER LIST MANAGEMENT */}
          {activeSubTab === 'orders' && (
            <div className="space-y-4" id="orders-admin-panel">
              {orders.length === 0 ? (
                <div className="text-center py-12 text-slate-450 italic font-medium">Belum ada antrian pesanan masuk hari ini.</div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-150 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900" id="orders-table-wrapper">
                  <table className="w-full text-left text-xs border-collapse font-sans">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-150 text-slate-400 dark:bg-slate-950 dark:border-slate-850">
                        <th className="p-4 font-extrabold uppercase tracking-wider">ID Order</th>
                        <th className="p-4 font-extrabold uppercase tracking-wider">Pelanggan</th>
                        <th className="p-4 font-extrabold uppercase tracking-wider">Menu Detail</th>
                        <th className="p-4 font-extrabold uppercase tracking-wider">Pengantaran</th>
                        <th className="p-4 font-extrabold uppercase tracking-wider">Total Belanja</th>
                        <th className="p-4 font-extrabold uppercase tracking-wider text-center">Aksi Status Dapur</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-705 dark:text-slate-355">
                      {orders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50/45 dark:hover:bg-slate-950/20 transition">
                          <td className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                            {ord.id}
                            <span className="block text-[8px] text-slate-400 font-normal mt-1">Dipesan: {new Date(ord.orderDate).toLocaleTimeString('id-id', { hour: '2-digit', minute: '2-digit' })}</span>
                          </td>
                          <td className="p-4">
                            <span className="font-bold block text-[11px]">{ord.userName}</span>
                            <span className="text-[10px] text-slate-400 block font-mono truncate max-w-28">{ord.userEmail}</span>
                          </td>
                          <td className="p-4">
                            <div className="max-w-44 space-y-1">
                              {ord.items.map((it, idx) => (
                                <p key={idx} className="line-clamp-1">
                                  🍖 {it.menuItem.name} <span className="font-mono text-[9px] text-slate-400 font-bold">x{it.quantity}</span>
                                </p>
                              ))}
                              {ord.notes && (
                                <p className="text-[10px] italic text-rose-500 block max-w-44 truncate">📝 Catatan: "{ord.notes}"</p>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="font-bold flex items-center gap-1 max-w-36 truncate" title={ord.address}>
                              📍 {ord.address}
                            </span>
                            <span className="text-[9px] text-slate-400 uppercase font-mono block mt-1">{ord.deliveryMethod === 'delivery' ? 'Kirim Kurir' : 'Ambil Sendiri'}</span>
                          </td>
                          <td className="p-4 font-mono font-black text-orange-505 dark:text-orange-400">
                            {formatRupiah(ord.finalPrice)}
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-1.5" id="order-status-actions-group">
                              {ord.status !== 'completed' && ord.status !== 'cancelled' ? (
                                <>
                                  <button
                                    onClick={() => handleChangeOrderStatus(ord.id, 'cooking')}
                                    className={`rounded px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                                      ord.status === 'cooking' 
                                        ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/10' 
                                        : 'bg-slate-100 hover:bg-orange-500/10 text-slate-705 hover:text-orange-550 dark:bg-slate-800'
                                    }`}
                                  >
                                    🍳 Masak
                                  </button>
                                  <button
                                    onClick={() => handleChangeOrderStatus(ord.id, 'delivering')}
                                    className={`rounded px-2.5 py-1 text-[10px] font-bold transition cursor-pointer ${
                                      ord.status === 'delivering' 
                                        ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/10' 
                                        : 'bg-slate-100 hover:bg-rose-500/10 text-slate-705 hover:text-rose-550 dark:bg-slate-800'
                                    }`}
                                  >
                                    🏍️ Kirim
                                  </button>
                                  <button
                                    onClick={() => handleChangeOrderStatus(ord.id, 'completed')}
                                    className="rounded bg-gradient-to-r from-orange-500 to-rose-500 px-3 py-1 text-[10px] font-bold text-white shadow-sm shadow-orange-500/15 hover:opacity-90 transition cursor-pointer"
                                  >
                                    ✅ Selesai
                                  </button>
                                  <button
                                    onClick={() => handleChangeOrderStatus(ord.id, 'cancelled')}
                                    className="rounded bg-slate-100 dark:bg-slate-800 hover:bg-red-500 hover:text-white px-2.5 py-1 text-[10px] font-bold text-slate-500 transition cursor-pointer"
                                    title="Batalkan Pesanan"
                                  >
                                    Batal
                                  </button>
                                </>
                              ) : (
                                <span className={`rounded-full px-2.5 py-0.5 text-[9px] uppercase font-black tracking-wider ${ord.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'}`}>
                                  {ord.status === 'completed' ? 'Selesai Lunas' : 'Dibatalkan'}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MENU CATALOG LISTING & CREATOR */}
          {activeSubTab === 'menu' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="menu-admin-panel">
              
              {/* Product Creator Column */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 h-fit" id="menu-adder-form-card">
                <h3 className="text-xs font-black uppercase tracking-widest text-orange-500 mb-4 flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-orange-500" /> Unggah Hidangan Baru
                </h3>

                <form onSubmit={handleAddProduct} className="space-y-4" id="add-menu-form">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Nama Masakan</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Bebek Goreng Kremes BEKAM"
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Kategori Menu</label>
                    <select
                      value={newProductCategory}
                      onChange={(e) => setNewProductCategory(e.target.value as CategoryType)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="makanan">🍛 Makanan Berat</option>
                      <option value="minuman">🥤 Minuman</option>
                      <option value="camilan">🍟 Camilan / Snack</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3" id="menu-adder-double">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">Harga (Rp)</label>
                      <input
                        type="number"
                        required
                        placeholder="Contoh: 35000"
                        value={newProductPrice}
                        onChange={(e) => setNewProductPrice(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">Waktu Masak (Menit)</label>
                      <input
                        type="number"
                        required
                        placeholder="10"
                        value={newProductPrepTime}
                        onChange={(e) => setNewProductPrepTime(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Foto Makanan HD (URL Unsplash)</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/promo-food-url..."
                      value={newProductImage}
                      onChange={(e) => setNewProductImage(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Deskripsi Rasa & Sifat Menu</label>
                    <textarea
                      required
                      placeholder="Ceritakan rasa masakan, bumbu kacang, isian telur dan kepedasannya..."
                      value={newProductDesc}
                      onChange={(e) => setNewProductDesc(e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 py-3 text-xs font-black uppercase text-white shadow-md shadow-orange-500/15 hover:opacity-90 transition cursor-pointer"
                  >
                    🚀 PUBLIKASIKAN MENU
                  </button>
                </form>
              </div>

              {/* Product Viewer Column */}
              <div className="lg:col-span-2 space-y-3" id="menu-remover-list">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-455 px-1">
                  Menu Aktif BEKAM ({menuItems.length})
                </h3>

                <div className="max-h-[500px] overflow-y-auto space-y-2 pr-1.5 scrollbar-thin">
                  {menuItems.map((item) => (
                    <div 
                      key={item.id}
                      className="rounded-xl border border-slate-100 bg-white p-3 shadow-none flex items-center justify-between dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt={item.name} referrerPolicy="no-referrer" className="h-11 w-11 rounded-lg object-cover" />
                        <div>
                          <h4 className="text-xs font-extrabold">{item.name}</h4>
                          <span className="text-[10px] font-bold text-orange-500 inline-block mt-0.5">{formatRupiah(item.price)}</span>
                          <span className="text-[9px] font-mono text-slate-400 ml-1 bg-slate-50 px-1.5 py-0.5 rounded uppercase dark:bg-slate-950">{item.category}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteProduct(item.id, item.name)}
                        className="rounded-lg p-2 text-slate-400 hover:text-red-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                        title="Delete Menu"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: PROMO VOUCHERS CREATOR */}
          {activeSubTab === 'vouchers' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="vouchers-admin-panel">
              
              {/* Creator form */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 h-fit" id="promo-adder-card">
                <h3 className="text-xs font-black uppercase tracking-widest text-orange-500 mb-4 flex items-center gap-1.5">
                  <PenTool className="h-4 w-4 text-orange-500" /> Terbitkan Voucher Baru
                </h3>

                <form onSubmit={handleAddVoucher} className="space-y-4" id="add-voucher-form">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Kode Kupon (Gunakan Huruf Kapital)</label>
                    <input
                      type="text"
                      required
                      placeholder="CONTOH: HEMAT100K"
                      value={newVoucherCode}
                      onChange={(e) => setNewVoucherCode(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Tipe Diskon</label>
                    <select
                      value={newVoucherType}
                      onChange={(e) => {
                        setNewVoucherType(e.target.value as any);
                        setNewVoucherValue('');
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="percentage">Persentase (%)</option>
                      <option value="fixed">Nominal Tetap (Rp)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">
                      {newVoucherType === 'percentage' ? 'Nilai Potongan Persen (%)' : 'Nilai Potongan Tetap (Rp)'}
                    </label>
                    <input
                      type="number"
                      required
                      placeholder={newVoucherType === 'percentage' ? '50' : '20000'}
                      value={newVoucherValue}
                      onChange={(e) => setNewVoucherValue(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Minimum Pembelian (Rp)</label>
                    <input
                      type="number"
                      required
                      placeholder="40000"
                      value={newVoucherMin}
                      onChange={(e) => setNewVoucherMin(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/55 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 py-3 text-xs font-black uppercase text-white shadow-md shadow-orange-500/15 hover:opacity-90 transition cursor-pointer"
                  >
                    🎉 TERBITKAN VOUCHER KUPON
                  </button>
                </form>
              </div>

              {/* Vouchers list view */}
              <div className="lg:col-span-2 space-y-3" id="vouchers-remover-list">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-455 px-1">
                  Kupon Aktif BEKAM ({vouchers.length})
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vouchers.map((v) => (
                    <div 
                      key={v.code}
                      className="rounded-3xl border border-dashed border-orange-300 bg-orange-500/5 p-4 shadow-sm flex items-center justify-between dark:border-orange-950 dark:bg-orange-950/10"
                    >
                      <div>
                        <span className="rounded bg-gradient-to-r from-orange-500 to-rose-500 text-white px-2.5 py-0.5 text-xs font-black font-mono tracking-wide">
                          {v.code}
                        </span>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-2.5 max-w-44 leading-relaxed">
                          {v.description}
                        </p>
                        <span className="block text-[9px] text-slate-400 font-mono mt-1">Min. Belanja: {formatRupiah(v.minPurchase)}</span>
                      </div>

                      <button
                        onClick={() => handleDeleteVoucher(v.code)}
                        className="rounded-lg p-2 text-slate-450 hover:text-red-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                        title="Hapus Voucher"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: ACTIVE USER DATABASE PEEK */}
          {activeSubTab === 'users' && (
            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden" id="users-admin-peek">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-slate-400 dark:bg-slate-950 dark:border-slate-850">
                    <th className="p-4 font-bold font-sans uppercase">Nama Akun</th>
                    <th className="p-4 font-bold font-sans uppercase">Alamat Email</th>
                    <th className="p-4 font-bold font-sans uppercase">Hak Akses Role</th>
                    <th className="p-4 font-bold font-sans uppercase">Lokasi Saved Alamat</th>
                    <th className="p-4 font-bold font-sans uppercase">Sisa Saldo E-Wallet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {/* Pull active registered user directly from database */}
                  {[
                    MockDatabase.getActiveUser(),
                    { name: 'BEKAM Resto Manager', email: 'admin@bekam.com', role: 'admin', addresses: ['Blok A No. 3 Jakarta'], balance: 10000000 }
                  ]
                    .filter(Boolean)
                    .map((usr, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <td className="p-4 flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm shadow-orange-500/15">{usr.name.charAt(0)}</div>
                          <span className="font-extrabold">{usr.name}</span>
                        </td>
                        <td className="p-4 font-mono">{usr.email}</td>
                        <td className="p-4 uppercase">
                          <span className={`rounded-full px-2.5 py-0.5 text-[8px] font-black ${usr.role === 'admin' ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400' : 'bg-emerald-100 text-emerald-700'}`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="p-4 max-w-xs truncate" title={usr.addresses.join(', ')}>
                          📍 {usr.addresses[0] || 'Belum diisi'}
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-700 dark:text-slate-350">{formatRupiah(usr.balance)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
