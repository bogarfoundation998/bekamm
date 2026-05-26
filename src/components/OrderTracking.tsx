import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Package, ChevronRight, CheckCircle, Truck, Clock, Compass, MapPin, IdCard, Coffee
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { MockDatabase } from '../data';

interface OrderTrackingProps {
  currentUserEmail: string;
  activeOrderId: string | null;
  onReviewsUpdated: () => void;
}

export default function OrderTracking({ currentUserEmail, activeOrderId, onReviewsUpdated }: OrderTrackingProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const loaded = MockDatabase.getOrders().filter(o => o.userEmail === currentUserEmail);
    setOrders(loaded);

    // If an active order was passed (e.g. from successful checkout), select it
    if (activeOrderId) {
      const match = loaded.find(o => o.id === activeOrderId);
      if (match) {
        setSelectedOrder(match);
      }
    } else if (loaded.length > 0 && !selectedOrder) {
      setSelectedOrder(loaded[0]);
    }
  }, [currentUserEmail, activeOrderId]);

  const handleRefresh = () => {
    const loaded = MockDatabase.getOrders().filter(o => o.userEmail === currentUserEmail);
    setOrders(loaded);
    if (selectedOrder) {
      const match = loaded.find(o => o.id === selectedOrder.id);
      if (match) {
        setSelectedOrder(match);
      }
    }
  };

  // Helper inside customer tracker to simulate moving the kitchen along
  // Highly premium utility for users testing the applet
  const handleSimulateStatus = (nextState: OrderStatus) => {
    if (!selectedOrder) return;
    
    const allOrders = MockDatabase.getOrders();
    const updated = allOrders.map(o => {
      if (o.id === selectedOrder.id) {
        return { ...o, status: nextState };
      }
      return o;
    });

    MockDatabase.saveOrders(updated);
    handleRefresh();
  };

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return 0;
      case 'cooking': return 1;
      case 'delivering': return 2;
      case 'completed': return 3;
      default: return 0;
    }
  };

  const steps = [
    { title: 'Diterima', desc: 'Menunggu konfirmasi dapur', emoji: '🔔' },
    { title: 'Dimasak', desc: 'Makanan sedang dipersiapkan', emoji: '🍳' },
    { title: 'Dikirim', desc: 'Driver membawa pesanan Anda', emoji: '🏍️' },
    { title: 'Selesai', desc: 'Telah sampai di tujuan', emoji: '❤️' }
  ];

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="py-10 dark:text-neutral-50" id="tracking-wrapper">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8" id="tracking-intro-row">
          <span className="rounded-full bg-orange-500/10 px-3.5 py-1.5 text-xs font-bold text-orange-500 dark:bg-orange-500/20">
            Realtime Tracking
          </span>
          <h2 className="mt-2 text-3xl font-black font-sans tracking-tight text-slate-900 dark:text-slate-100">
            Pantau Perjalanan Kuliner Anda 🏍️
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
            Lihat status persiapan dapur dan estimasi waktu antar secara terintegrasi.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="my-16 rounded-3xl border border-neutral-100 bg-white p-12 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-900" id="tracking-empty">
            <span className="text-5xl block animate-pulse">🛵</span>
            <h3 className="mt-4 text-lg font-bold">Belum Ada Riwayat Pesanan</h3>
            <p className="mx-auto mt-2 max-w-sm text-xs text-neutral-500">
              Anda belum melakukan pembelian apa pun hari ini. Yuk belanja makanan segar di tab "Daftar Menu" sekarang!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3" id="tracking-split-screen">
            
            {/* LEFT SIDE list of past orders */}
            <div className="space-y-3" id="orders-sidebar-list">
              <h3 className="text-xs font-extrabold text-neutral-450 text-neutral-400 uppercase tracking-widest px-1">
                Riwayat Pesanan ({orders.length})
              </h3>

              <div className="max-h-[550px] overflow-y-auto space-y-2.5 pr-1.5 scrollbar-thin">
                {orders.map((ord) => {
                  const isActive = selectedOrder?.id === ord.id;
                  return (
                    <div
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className={`rounded-2xl border p-4 cursor-pointer transition flex items-center justify-between ${
                        isActive
                          ? 'border-orange-500 bg-orange-500/5 shadow-md shadow-orange-500/5'
                          : 'border-slate-100 hover:bg-slate-50/50 dark:border-slate-800 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div>
                        <span className="font-mono text-[10px] font-bold text-slate-400">ID: {ord.id}</span>
                        <h4 className="text-xs font-bold mt-0.5 max-w-36 truncate text-slate-800 dark:text-slate-150">
                          {ord.items[0]?.menuItem.name} {ord.items.length > 1 && `+${ord.items.length - 1} menu`}
                        </h4>
                        <span className="block mt-1.5 text-[10px] text-orange-550 font-bold font-mono">
                          {formatRupiah(ord.finalPrice)}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className={`rounded-full px-2.5 py-1 text-[9px] uppercase font-black tracking-wide ${
                          ord.status === 'completed' 
                            ? 'bg-green-150 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                            : ord.status === 'cancelled'
                            ? 'bg-red-155 text-red-655 dark:bg-red-950/20'
                            : 'bg-orange-100 text-orange-850 dark:bg-orange-950/40 dark:text-orange-400 animate-pulse'
                        }`}>
                          {ord.status === 'pending' ? 'Diterima' : ord.status === 'cooking' ? 'Dimasak' : ord.status === 'delivering' ? 'Dikirim' : ord.status === 'completed' ? 'Selesai' : 'Batal'}
                        </span>
                        <span className="block mt-1.5 text-[9px] font-mono text-slate-400">
                          {new Date(ord.orderDate).toLocaleTimeString('id-id', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT SIDE active selected tracking detailed layout */}
            <div className="lg:col-span-2 space-y-6" id="tracking-active-pane">
              {selectedOrder ? (
                <div className="rounded-3xl border border-neutral-100 bg-white p-6 shadow-md dark:border-neutral-800 dark:bg-neutral-900">
                  
                  {/* Title Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-50 pb-4 mb-6 dark:border-slate-800">
                    <div>
                      <span className="font-mono text-xs font-semibold text-slate-400">ID Pesanan: {selectedOrder.id}</span>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        Dipesan pada: {new Date(selectedOrder.orderDate).toLocaleString('id-ID')}
                      </p>
                    </div>

                    <div className="mt-2.5 sm:mt-0 flex gap-2">
                       <button 
                        onClick={handleRefresh}
                        className="rounded-lg border border-slate-200 bg-white hover:border-orange-500 dark:bg-slate-800 dark:hover:border-slate-705 text-xs px-3.5 py-1.5 font-bold transition duration-200 cursor-pointer text-slate-750 dark:text-slate-200"
                      >
                        🔄 Segarkan Status
                      </button>
                    </div>
                  </div>

                  {/* STEPPER PROGRESS ROW */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 dark:bg-slate-950/40 dark:border-slate-850 animate-pulse" id="stepper-visualizer">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-2 relative">
                      
                      {/* Connection bar only on desktop */}
                      <div className="hidden sm:block absolute top-[18px] left-[5%] right-[5%] h-1 bg-slate-200 dark:bg-slate-800 -z-0" />
                      
                      {steps.map((step, idx) => {
                        const isDone = getStepIndex(selectedOrder.status) >= idx;
                        const isCurrent = getStepIndex(selectedOrder.status) === idx;
                        return (
                          <div key={idx} className="flex sm:flex-col items-center gap-3 sm:gap-1.5 text-center flex-1 relative z-10 w-full sm:w-auto">
                            
                            {/* Circle */}
                            <div className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-bold shadow-md transition duration-300 ${
                              isDone 
                                ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white ring-4 ring-orange-500/15' 
                                : 'bg-white text-slate-400 border border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                            }`}>
                              {isDone ? <CheckCircle className="h-5 w-5" /> : step.emoji}
                            </div>

                            {/* Info texts */}
                            <div className="text-left sm:text-center">
                              <h4 className={`text-xs font-black ${isCurrent ? 'text-orange-500' : 'text-slate-700 dark:text-slate-350'}`}>
                                {step.title}
                              </h4>
                              <p className="text-[9px] text-slate-400 line-clamp-1">{step.desc}</p>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ACTIVE SIMULATION BUTTONS (FOR TEST CLIENTS) */}
                  <div className="mt-5 rounded-2xl border border-dashed border-orange-300 bg-orange-500/5 p-4 dark:border-orange-950/20">
                    <h4 className="text-xs font-bold text-orange-650 dark:text-orange-400 mb-2 flex items-center gap-1">
                      <Compass className="h-3.5 w-3.5 text-orange-500" /> Simulasi Dapur & Delivery (Keren untuk Tester)
                    </h4>
                    <p className="text-[10px] text-slate-500 mb-3 leading-relaxed">
                      Sebab aplikasi ini tidak terekspos ke printer kasir resto fisik, silakan klik tombol di bawah untuk menyimulasikan perjalanan pesanan Anda:
                    </p>
                    
                    <div className="flex flex-wrap gap-1.5" id="simulator-buttons">
                      <button
                        onClick={() => handleSimulateStatus('pending')}
                        className="rounded bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-semibold hover:border-orange-500 dark:bg-slate-800 dark:border-slate-700"
                      >
                        Menunggu
                      </button>
                      <button
                        onClick={() => handleSimulateStatus('cooking')}
                        className="rounded bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-semibold hover:border-orange-500 dark:bg-slate-800 dark:border-slate-700"
                      >
                        🍳 Masak Menu
                      </button>
                      <button
                        onClick={() => handleSimulateStatus('delivering')}
                        className="rounded bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-semibold hover:border-orange-500 dark:bg-slate-800 dark:border-slate-700"
                      >
                        🏍️ Kirim Ke Kurir
                      </button>
                      <button
                        onClick={() => handleSimulateStatus('completed')}
                        className="rounded bg-gradient-to-r from-orange-500 to-rose-500 px-3 py-1 text-[10px] font-bold text-white hover:from-orange-600 hover:to-rose-600 transition"
                      >
                        ✅ Selesai Diterima!
                      </button>
                    </div>
                  </div>

                  {/* ORDER DETAILS RECEIPT BREAKDOWN */}
                  <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800" id="tracking-items-list">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1">
                      <Package className="h-4 w-4 text-orange-500" /> Sajian Yang Memanjakan Lidah
                    </h3>

                    <div className="space-y-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs text-slate-705 dark:text-slate-300 font-medium">
                          <span>{item.menuItem.name} <span className="font-mono text-slate-400 text-[10px]">x{item.quantity}</span></span>
                          <span className="font-mono font-semibold">{formatRupiah(item.menuItem.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs gap-4 text-slate-505" id="recipient-details">
                      <div>
                        {selectedOrder.deliveryMethod === 'delivery' ? (
                          <>
                            <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-orange-500 shrink-0" /> Lokasi Pengiriman:
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5 whitespace-pre-line max-w-sm">{selectedOrder.address}</p>
                          </>
                        ) : (
                          <>
                            <p className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                              <Coffee className="h-3.5 w-3.5 text-orange-500 shrink-0" /> Lokasi Pickup:
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">Kitchen Utama Bebek Ayam BEKAM (Ruko Blok A No. 3, Jakarta Selatan)</p>
                          </>
                        )}
                      </div>

                      {selectedOrder.driverName && selectedOrder.status === 'delivering' && (
                        <div className="rounded-xl border border-slate-200 p-2.5 bg-slate-50 flex items-center gap-2 text-[11px] dark:border-slate-800 dark:bg-slate-950">
                          <span className="text-sm">🏍️</span>
                          <div>
                            <span className="font-bold text-slate-00 dark:text-slate-200 block">Kurir Antar:</span>
                            <span className="text-slate-450 block">{selectedOrder.driverName}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 border-t border-slate-50 pt-4 flex justify-between text-sm font-bold dark:border-slate-800" id="tracking-final-bill">
                      <span>Metode bayar: <span className="underline uppercase font-mono text-[11px] font-bold text-slate-400">{selectedOrder.paymentMethod}</span></span>
                      <span>Total Biaya: <span className="text-orange-500 font-mono text-base">{formatRupiah(selectedOrder.finalPrice)}</span></span>
                    </div>

                  </div>

                </div>
              ) : (
                <div className="p-12 text-center text-neutral-400">Silakan klik salah satu pesanan di panel kiri untuk melacak progresnya secara detail!</div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
