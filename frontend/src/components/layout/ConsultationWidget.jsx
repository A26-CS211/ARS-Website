import { useState, useEffect, useRef } from "react";
import { ArrowRight, Cpu, X } from "lucide-react";
import { WHATSAPP_URL } from "../../app/constants.js";

export default function ConsultationWidget({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "ars",
      text: "Halo, saya asisten teknis ARS. Jelaskan kebutuhan Anda — misalnya ukuran rack, jumlah server, atau komponen yang mau dicetak — dan saya bantu susun estimasi awalnya.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef(null);
  const replies = [
    "Untuk server 4U, ruang lingkup dapat mencakup pemasangan rackmount, cable management, instalasi Linux headless, konfigurasi software RAID, dan uji termal. Biaya dasar racking 4U adalah Rp 450.000 per kunjungan. Seluruh hardware disediakan oleh klien.",
    "Untuk braket server, rekomendasi awal adalah material PETG atau PETG-CF dengan pola Gyroid 40% dan preset 0.20mm Standard @BBL P2S. Parameter akhir perlu disesuaikan dengan geometri dan beban aktual.",
    "Siapkan server dan seluruh komponennya, akses lokasi, kebutuhan sistem operasi dan jaringan, serta jadwal kunjungan. Tim ARS tidak menyediakan atau menjual hardware.",
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const [visible, setVisible] = useState(isOpen);
  // Mount during render when the parent opens the panel, so the entrance
  // animation has a frame to run in.
  if (isOpen && !visible) setVisible(true);

  // Closing is derived rather than stored: the exit animation plays while the
  // panel is still mounted and the parent has already flipped isOpen to false.
  const closing = !isOpen && visible;

  useEffect(() => {
    if (!closing) return undefined;
    const timer = window.setTimeout(() => setVisible(false), 140);
    return () => window.clearTimeout(timer);
  }, [closing]);

  if (!visible) return null;

  function send(text = draft) {
    if (!text.trim() || messages.filter((m) => m.role === "user").length >= 5) return;
    const reply = /braket|infill|cetak|3d/i.test(text)
      ? replies[1]
      : /siap|persiap|onsite/i.test(text)
        ? replies[2]
        : replies[0];
    setMessages((current) => [
      ...current,
      { role: "user", text: text.trim() },
      { role: "ars", text: reply },
    ]);
    setDraft("");
  }
  const limitReached = messages.filter((m) => m.role === "user").length >= 5;

  return (
    <div className={`fixed bottom-24 right-6 z-50 flex h-[500px] w-96 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ${closing ? "ars-widget-out" : "ars-widget-in"}`}>
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-50 text-blue-600">
            <Cpu size={16} />
          </span>
          <h2 className="font-display text-sm font-bold text-slate-900">ARS Tech Assistant</h2>
        </div>
        <button onClick={onClose} className="rounded-full p-1 hover:bg-slate-100">
          <X size={18} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto bg-slate-50/70 p-4 space-y-3">
        {messages.map((message, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-5 ${message.role === "user" ? "ml-auto bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-700"}`}
          >
            {message.text}
          </div>
        ))}
        {limitReached && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-bold">Batas chat harian tercapai (5 pesan).</p>
            <p className="mt-1 text-[11px]">Lanjutkan diskusi via WhatsApp untuk konsultasi lebih detail.</p>
            <a
              href={`${WHATSAPP_URL}?text=Halo%20Tim%20Dispatch%20ARS%2C%20saya%20ingin%20melanjutkan%20konsultasi`}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-bold text-amber-900 underline"
            >
              Hubungi WhatsApp <ArrowRight size={12} />
            </a>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t border-slate-100 p-3">
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            disabled={limitReached}
            placeholder="Tulis pesan..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 disabled:bg-slate-100"
          />
          <button
            onClick={() => send()}
            disabled={limitReached || !draft.trim()}
            className="btn-industrial rounded-[4px] bg-blue-600 px-3 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
