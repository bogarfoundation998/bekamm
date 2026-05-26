import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Star, Filter, Heart, MessageSquare, Plus, ShoppingCart, 
  Clock, X, ChevronRight, Sparkles, Send
} from 'lucide-react';
import { MenuItem, CategoryType, CartItem, Review } from '../types';
import { MockDatabase } from '../data';

interface MenuSectionProps {
  onAddToCart: (item: MenuItem, quantity: number, notes?: string) => void;
  menuItems: MenuItem[];
  onReviewsUpdated: () => void;
}

export default function MenuSection({ onAddToCart, menuItems, onReviewsUpdated }: MenuSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('semua');
  const [priceRange, setPriceRange] = useState<number>(60000);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [likedItems, setLikedItems] = useState<Record<string, boolean>>({});

  // Review Input Form State
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Filter calculations
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'semua' || item.category === selectedCategory;
    const matchesPrice = item.price <= priceRange;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const handleToggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenDetail = (item: MenuItem) => {
    setSelectedItem(item);
    setReviewName('');
    setReviewComment('');
    setReviewRating(5);
    setReviewSuccess(false);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    if (!reviewName.trim() || !reviewComment.trim()) {
      alert('Mohon isi nama dan komentar Anda!');
      return;
    }

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      menuItemId: selectedItem.id,
      userName: reviewName,
      userEmail: 'reviewer@bekam.com',
      rating: reviewRating,
      comment: reviewComment,
      date: new Date().toISOString()
    };

    MockDatabase.addReview(newRev);
    onReviewsUpdated(); // Alert App.tsx to reload from DB
    
    setReviewSuccess(true);
    setReviewComment('');
    setReviewName('');
    
    // Close success alert after 3 seconds
    setTimeout(() => {
      setReviewSuccess(false);
    }, 3000);
  };

  const getItemReviews = (menuId: string): Review[] => {
    return MockDatabase.getReviews().filter(r => r.menuItemId === menuId);
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="py-10 dark:text-neutral-50" id="menu-section-wrapper">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER */}
        <div className="mb-8 text-center" id="menu-section-header">
          <span className="rounded-full bg-orange-500/10 px-3.5 py-1.5 text-xs font-bold text-orange-500 dark:bg-orange-500/20">
            Daftar Kuliner Kami
          </span>
          <h2 className="mt-2 text-3xl font-extrabold font-sans tracking-tight text-slate-900 dark:text-slate-150 sm:text-4xl">
            Sajian Cita Rasa Autentik Nusantara
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500 dark:text-slate-400 font-medium">
            Dibuat segar setiap hari oleh chef berpengalaman menggunakan rempah pilihan lokal kelas satu.
          </p>
        </div>

        {/* SEARCH & FILTER CONTROLS */}
        <div className="mb-8 rounded-2xl bg-white p-5 shadow-md border border-slate-150 dark:border-slate-800 dark:bg-slate-900" id="search-filter-controls">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-450">
                <Search className="h-5 w-5" />
              </span>
              <input
                type="text"
                placeholder="Cari masakan favorit Anda (contoh: sate, nasi goreng, es teh)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-orange-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:focus:bg-slate-950"
                id="menu-search-input"
              />
            </div>

            {/* Price Filter Slider */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4" id="price-slider-group">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-orange-500" />
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Saring Harga Maks:</span>
                <span className="text-xs font-bold font-mono text-slate-900 dark:text-slate-100">
                  {formatRupiah(priceRange)}
                </span>
              </div>
              <input
                type="range"
                min="5000"
                max="100000"
                step="5000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="h-1.5 w-full sm:w-44 accent-orange-500 rounded-lg cursor-pointer bg-slate-100 dark:bg-slate-800"
                id="price-range-slider"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800" id="category-tabs">
            {[
              { id: 'semua', label: '🍱 Semua Menu' },
              { id: 'makanan', label: '🍛 Makanan Berat' },
              { id: 'minuman', label: '🥤 Minuman Segar' },
              { id: 'camilan', label: '🍟 Camilan Santai' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 cursor-pointer ${
                  selectedCategory === tab.id
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/20'
                    : 'bg-slate-100/60 text-slate-600 hover:bg-slate-200/40 dark:bg-slate-800 dark:text-slate-350 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* MENU CARD GRID */}
        {filteredItems.length === 0 ? (
          <div className="my-16 text-center" id="menu-empty-state">
            <span className="text-4xl">🔍</span>
            <h3 className="mt-4 text-lg font-bold">Menu Tidak Ditemukan</h3>
            <p className="text-sm text-neutral-500">Coba kata kunci lain atau naikkan batasan saringan harga Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" id="menu-grid">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={item.id}
                  onClick={() => handleOpenDetail(item)}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-xl border border-slate-150 hover:border-orange-500/40 dark:bg-slate-900 dark:border-slate-800 cursor-pointer transition-all duration-300"
                >
                  {/* Photo with Overlay indicators */}
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    
                    {/* Dark/Warm Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Like Action */}
                    <button
                      onClick={(e) => handleToggleLike(item.id, e)}
                      className="absolute top-3 right-3 rounded-full bg-white/90 p-1.5 shadow-md backdrop-blur-sm text-slate-400 hover:text-rose-500 dark:bg-slate-800/80 transition"
                    >
                      <Heart 
                        className={`h-4.5 w-4.5 ${likedItems[item.id] ? 'fill-rose-500 text-rose-500' : ''}`} 
                      />
                    </button>

                    {/* Category Label */}
                    <span className="absolute bottom-3 left-3 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm shadow-orange-500/20">
                      {item.category === 'makanan' ? 'Makanan' : item.category === 'minuman' ? 'Minuman' : 'Camilan'}
                    </span>

                    {/* Original Price / Discount badge */}
                    {item.originalPrice && (
                      <span className="absolute top-3 left-3 rounded-lg bg-red-500 px-2.5 py-1 text-[10px] font-black tracking-wide text-white animate-pulse">
                        SAlE {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}%
                      </span>
                    )}
                  </div>

                  {/* Body details */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Rating & reviews summary info */}
                      <div className="mb-1 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-orange-500">
                          <Star className="h-3.5 w-3.5 fill-orange-500 stroke-none" />
                          {item.rating}
                          <span className="text-[10px] text-slate-400 font-medium">({item.ratingCount})</span>
                        </span>
                        
                        <span className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                          <Clock className="h-3 w-3" /> {item.preparationTime} min
                        </span>
                      </div>

                      {/* Food Name */}
                      <h4 className="font-sans text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-orange-500 transition-colors">
                        {item.name}
                      </h4>

                      {/* Small Desc */}
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>

                    {/* Price and Cart Action */}
                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        {item.originalPrice && (
                          <span className="block text-[10px] text-slate-400 line-through">
                            {formatRupiah(item.originalPrice)}
                          </span>
                        )}
                        <span className="text-sm font-black text-orange-500">{formatRupiah(item.price)}</span>
                      </div>

                      {/* Quick Add To Cart Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.isAvailable) {
                            onAddToCart(item, 1);
                          } else {
                            alert('Maaf, menu sedang habis terjual!');
                          }
                        }}
                        disabled={!item.isAvailable}
                        className={`rounded-xl p-2.5 shadow-md flex items-center justify-center transition-all cursor-pointer ${
                          item.isAvailable
                            ? 'bg-orange-500 text-white hover:bg-orange-650 shadow-md shadow-orange-500/15 active:scale-95'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-800'
                        }`}
                        title="Tambah ke Keranjang"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* DETAIL POPUP MODAL & PRODUCT REVIEWS */}
        <AnimatePresence>
          {selectedItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="menu-detail-overlay">
              {/* Overlay Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedItem(null)}
                className="absolute inset-0 bg-neutral-950"
              />

              {/* Popup Window */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 30 }}
                className="relative flex h-[90vh] w-full max-w-4xl flex-col bg-white overflow-hidden rounded-3xl shadow-2xl dark:bg-neutral-900"
                id="menu-detail-card"
              >
                {/* Close Button Header */}
                <button
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-4 right-4 z-10 rounded-full bg-white/80 p-2 shadow-md hover:bg-white dark:bg-neutral-800/80 dark:hover:bg-neutral-700 pointer-events-auto"
                >
                  <X className="h-5 w-5" />
                </button>

                {/* Left/Top Interactive Content */}
                <div className="flex flex-1 flex-col md:flex-row overflow-y-auto">
                  
                  {/* Image Part */}
                  <div className="relative w-full md:w-1/2 md:h-full bg-slate-100 min-h-64 h-72 md:min-h-0">
                    <img
                      src={selectedItem.image}
                      alt={selectedItem.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    
                    <div className="absolute bottom-5 left-5 text-white">
                      <span className="rounded bg-gradient-to-r from-orange-500 to-rose-500 px-3 py-1 text-[9px] font-bold uppercase tracking-wider shadow-md shadow-orange-500/20">
                        {selectedItem.category.toUpperCase()}
                      </span>
                      <h3 className="text-xl font-sans mt-1.5 font-bold tracking-tight">{selectedItem.name}</h3>
                      <p className="flex items-center gap-1.5 text-sm text-orange-300 font-semibold mt-1">
                        <Star className="h-4 w-4 fill-orange-300 stroke-none" /> {selectedItem.rating} ({selectedItem.ratingCount} Ulasan)
                      </p>
                    </div>
                  </div>

                  {/* Reviews & Description Section */}
                  <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
                    <div>
                      {/* Backlog descriptions */}
                      <span className="text-xs font-semibold text-neutral-400 uppercase">Deskripsi Masakan</span>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                        {selectedItem.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-neutral-500 dark:text-neutral-400 bg-neutral-50 p-3 rounded-xl dark:bg-neutral-950/40">
                        <span>Estimasi Masak: <span className="font-bold text-neutral-800 dark:text-neutral-100">{selectedItem.preparationTime} Menit</span></span>
                        <span>Rating Kebersihan: <span className="font-bold text-amber-500 flex items-center gap-0.5 inline-block"><Star className="h-3 w-3 fill-amber-500 stroke-none inline" /> 5.0</span></span>
                      </div>

                      {/* REVIEWS LIST */}
                      <div className="mt-6">
                        <h4 className="text-sm font-bold flex items-center gap-1.5 mb-3">
                          <MessageSquare className="h-4 w-4 text-amber-500" /> Ulasan Pelanggan ({getItemReviews(selectedItem.id).length})
                        </h4>

                        <div className="max-h-48 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-neutral-100">
                          {getItemReviews(selectedItem.id).length === 0 ? (
                            <p className="text-xs italic text-neutral-400">Belum ada ulasan untuk hidangan ini. Jadilah yang pertama memberikan ulasan!</p>
                          ) : (
                            getItemReviews(selectedItem.id).map((rev) => (
                              <div key={rev.id} className="rounded-xl bg-neutral-50/50 p-3 text-xs dark:bg-neutral-950/20 border border-neutral-100/10 mb-2">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-bold">{rev.userName}</span>
                                  <span className="flex items-center text-[10px] text-amber-500">
                                    {Array.from({ length: rev.rating }).map((_, i) => (
                                      <Star key={i} className="h-3 w-3 fill-amber-500 stroke-none" />
                                    ))}
                                    <span className="ml-1 text-[10px] text-neutral-400">{new Date(rev.date).toLocaleDateString('id-ID')}</span>
                                  </span>
                                </div>
                                <p className="text-neutral-600 dark:text-neutral-400">{rev.comment}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* ADD REVIEW FORM */}
                      <form onSubmit={handleSubmitReview} className="mt-6 border-t border-dotted border-neutral-100 pt-4 dark:border-neutral-800" id="add-review-form">
                        <h5 className="text-xs font-extrabold text-amber-600 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5" /> Berikan Ulasan Anda
                        </h5>

                        {reviewSuccess && (
                          <div className="mt-2 rounded bg-green-50 p-2 text-xs text-green-700 dark:bg-green-950/20 dark:text-green-300">
                            Terima kasih! Ulasan Anda berhasil disimpan dan rating dihitung otomatis.
                          </div>
                        )}

                        <div className="mt-3 grid grid-cols-2 gap-3" id="review-input-grid">
                          <div className="space-y-1">
                            <label className="text-[10px] text-neutral-500 font-semibold">Nama Anda</label>
                            <input
                              type="text"
                              required
                              placeholder="Masukkan nama"
                              value={reviewName}
                              onChange={(e) => setReviewName(e.target.value)}
                              className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] text-neutral-400 font-semibold">Rating Bintang</label>
                            <select
                              value={reviewRating}
                              onChange={(e) => setReviewRating(Number(e.target.value))}
                              className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700"
                            >
                              <option value="5">⭐⭐⭐⭐⭐ 5 Bintang</option>
                              <option value="4">⭐⭐⭐⭐ 4 Bintang</option>
                              <option value="3">⭐⭐⭐ 3 Bintang</option>
                              <option value="2">⭐⭐ 2 Bintang</option>
                              <option value="1">⭐ 1 Bintang</option>
                            </select>
                          </div>
                        </div>

                        <div className="mt-3.5 space-y-1">
                          <label className="text-[10px] text-neutral-400 font-semibold">Kritik & Saran / Komentar Masakan</label>
                          <textarea
                            required
                            placeholder="Tuliskan ulasan jujur tentang masakan kami..."
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            rows={2}
                            className="w-full rounded-lg border border-neutral-200 px-3 py-1.5 text-xs outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 resize-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 transition"
                        >
                          <Send className="h-3 w-3" /> Kirim Review
                        </button>
                      </form>
                    </div>

                    {/* Bottom Action Pane: Price & Add to Cart */}
                    <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between dark:border-slate-800">
                      <div>
                        <span className="block text-[10px] text-slate-400 uppercase font-bold">Harga Satuan</span>
                        <span className="text-xl font-black text-orange-500 font-mono">{formatRupiah(selectedItem.price)}</span>
                      </div>

                      <button
                        onClick={() => {
                          onAddToCart(selectedItem, 1);
                          setSelectedItem(null);
                        }}
                        className="rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-500/20 hover:from-orange-600 hover:to-rose-600 active:scale-95 flex items-center gap-2 cursor-pointer duration-200"
                      >
                        <ShoppingCart className="h-4 w-4" /> Beli & Tambah Keranjang
                      </button>
                    </div>
                  </div>

                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
