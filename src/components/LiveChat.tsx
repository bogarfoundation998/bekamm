import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, PhoneCall, Check, Smile } from 'lucide-react';
import { ChatMessage } from '../types';

export default function LiveChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'chat-init-1',
      sender: 'admin',
      text: 'Halo! Selamat datang di Layanan Pelanggan Bebek Ayam (BEKAM). Ada yang bisa kami bantu hari ini? 🍜',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      sender: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate Agent Reply after a slight delay
    setTimeout(() => {
      setIsTyping(false);
      let replyText = 'Maaf, kami kurang mengerti. Ketik salah satu kata kunci berikut: "status", "promo", "rekomendasi", "ongkir", atau "whatsapp"';
      
      const query = userMsg.text.toLowerCase();
      if (query.includes('status') || query.includes('pesan') || query.includes('lacak')) {
        replyText = 'Anda dapat melacak status pesanan terbaru Anda secara live melalui tab "Status Pesanan" di menu navigasi atas. Kami pastikan driver meluncur cepat! 🏍️';
      } else if (query.includes('promo') || query.includes('diskon') || query.includes('voucher')) {
        replyText = 'Gunakan kode promo "DISKON50" untuk potongan 50% atau "HEMAT20K" untuk potongan langsung Rp 20.000! Kupon dapat dimasukkan saat di halaman keranjang belanja. 🤑';
      } else if (query.includes('rekomendasi') || query.includes('enak') || query.includes('favorit')) {
        replyText = 'Nasi Goreng Spesial BEKAM 🍳 & Sate Ayam Madura 🍢 adalah menu paling laror (paling favorit) kami minggu ini! Silakan dicoba, pasti ketagihan!';
      } else if (query.includes('ongkir') || query.includes('kirim')) {
        replyText = 'Biaya delivery standar kami hanya Rp 10.000. Tersedia kode promo "GRATISONGKIR" untuk gratis ongkir dengan min. pembelian Rp 30.000!';
      } else if (query.includes('hai') || query.includes('halo') || query.includes('p') || query.includes('pagi') || query.includes('siang') || query.includes('malam')) {
        replyText = 'Halo! Senang menyapa Anda. Ada yang bisa kami bantu? Anda juga bisa menghubungi Admin kami via WhatsApp langsung dengan tombol telepon di atas.';
      } else if (query.includes('whatsapp') || query.includes('wa') || query.includes('telepon')) {
        replyText = 'Tentu! Anda bisa mengklik ikon Telepon di atas obrolan ini untuk langsung terhubung dengan WhatsApp resmi kami di +62-812-3456-7890. Chat Anda akan langsung dilayani!';
      }

      const agentMsg: ChatMessage = {
        id: `chat-${Date.now() + 1}`,
        sender: 'admin',
        text: replyText,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, agentMsg]);
    }, 1500);
  };

  const getWhatsAppURL = () => {
    const text = 'Halo Bebek Ayam (BEKAM) Admin, saya ingin bertanya tentang pesanan kuliner saya...';
    return `https://wa.me/6281234567890?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end" id="live-chat-widget">
      {/* Expanded Chat Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 50 }}
            transition={{ type: 'spring', damping: 20 }}
            className="mb-4 flex h-[480px] w-88 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-neutral-100 dark:border-neutral-800 dark:bg-neutral-900"
            id="chat-box"
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-3 text-white shadow-sm" id="chat-header">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-white">
                    🍳
                  </div>
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-orange-500 bg-emerald-500" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold tracking-tight">BEKAM CS Agent</h4>
                  <p className="text-[10px] text-white/80 flex items-center gap-1">
                    🟢 Online • Siap Bantu
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={getWhatsAppURL()}
                  target="_blank"
                  rel="noreferrer"
                  title="Hubungi WhatsApp"
                  className="rounded-lg p-1.5 hover:bg-white/15 cursor-pointer"
                  id="whatsapp-call-btn"
                >
                  <PhoneCall className="h-4 w-4" />
                </a>
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1.5 hover:bg-white/15 cursor-pointer"
                  id="close-chat-btn"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Quick Helper Suggestions */}
            <div className="bg-neutral-50 px-3 py-2 flex gap-1.5 overflow-x-auto border-b border-neutral-100 text-xs text-neutral-600 dark:bg-neutral-950/40 dark:border-neutral-800 scrollbar-none" id="quick-helpers">
              {[
                { label: '🎫 Kode Promo', msg: 'Ada promo apa saja hari ini?' },
                { label: '🏍️ Lacak Pesanan', msg: 'Di mana status pesanan saya?' },
                { label: '🍲 Menu Mantap', msg: 'Rekomendasi menu paling enak' },
                { label: '💬 WhatsApp', msg: 'Mau Hubungi langsung via WhatsApp' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputText(item.msg);
                  }}
                  className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1 hover:border-orange-500 hover:text-orange-500 cursor-pointer transition dark:bg-slate-800 dark:border-slate-700 dark:text-slate-350"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 dark:bg-neutral-900/50" id="chat-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-br-none shadow-orange-500/10'
                        : 'bg-slate-100 text-slate-800 rounded-bl-none dark:bg-slate-850 dark:text-slate-205'
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  </div>
                  <span className="mt-1 text-[9px] text-neutral-400 font-mono px-1">
                    {msg.timestamp} {msg.sender === 'user' && <Check className="inline h-2.5 w-2.5 text-neutral-400" />}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="flex flex-col items-start" id="chat-agent-typing">
                  <div className="max-w-[80%] rounded-2xl bg-neutral-100 px-4 py-2 text-xs text-neutral-500 dark:bg-neutral-800 rounded-bl-none flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 border-t border-neutral-100 p-3 dark:border-neutral-800"
              id="chat-input-form"
            >
              <input
                type="text"
                placeholder="Ketik pesan..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                id="chat-text-area"
              />
              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-orange-500 to-rose-500 p-2 text-white hover:opacity-90 shadow-md flex items-center justify-center cursor-pointer transition"
                id="send-chat-btn"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Chat Trigger Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-2xl shadow-orange-500/15 hover:from-orange-600 hover:to-rose-600 relative cursor-pointer"
        id="chat-floating-button"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <>
            <MessageCircle className="h-6 w-6" />
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse">
              1
            </span>
          </>
        )}
      </motion.button>
    </div>
  );
}
