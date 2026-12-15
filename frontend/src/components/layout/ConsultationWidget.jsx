import { useState, useEffect, useRef } from "react";
import { ArrowRight, Cpu, Loader2, X } from "lucide-react";
import { WHATSAPP_URL } from "../../app/constants.js";
import api from "../../lib/api.js";

function MessageContent({ message }) {
  if (message.role === "user") {
    return <span>{message.text}</span>;
  }
  return (
    <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">
      {message.text}
    </div>
  );
}

export default function ConsultationWidget({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: "ars",
      text: "Halo, saya asisten teknis ARS. Jelaskan kebutuhan Anda — misalnya ukuran rack, jumlah server, atau komponen yang mau dicetak — dan saya bantu susun estimasi awalnya.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const closeButtonRef = useRef(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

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

  // The panel is not modal: the page behind it stays usable. Move focus into
  // the panel when it opens; AppLayout hands focus back to the trigger on close.
  useEffect(() => {
    if (!visible) return undefined;
    closeButtonRef.current?.focus();
    return undefined;
  }, [visible]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!visible) return null;

  async function send(text = draft) {
    const trimmed = text.trim();
    if (!trimmed || loading || messages.filter((m) => m.role === "user").length >= 10) return;

    const historyPayload = messages
      .slice(1)
      .filter((m) => m.text && !m.text.startsWith("[Error]"))
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));

    const id = nextIdRef.current;
    nextIdRef.current += 2;
    setDraft("");
    setMessages((current) => [...current, { id, role: "user", text: trimmed }]);
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", {
        message: trimmed,
        history: historyPayload,
      });
      const replyText = res.data?.data?.reply || "Maaf, tidak ada respons dari AI.";
      setMessages((current) => [...current, { id: id + 1, role: "ars", text: replyText }]);
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Gagal terhubung ke asisten AI.";
      setMessages((current) => [
        ...current,
        { id: id + 1, role: "ars", text: `[Error] ${errorMsg}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const userMsgCount = messages.filter((m) => m.role === "user").length;
  const limitReached = userMsgCount >= 10;

  return (
    <div
      role="dialog"
      aria-labelledby="ars-chat-title"
      className={`ars-widget fixed bottom-24 left-4 right-4 z-50 flex h-[min(500px,calc(100dvh-9rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-96 ${closing ? "ars-widget-out" : "ars-widget-in"}`}
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-50 text-blue-600">
            <Cpu size={16} aria-hidden="true" />
          </span>
          <h2 id="ars-chat-title" className="font-display text-sm font-bold text-slate-900">ARS Tech Assistant</h2>
        </div>
        <button
          type="button"
          ref={closeButtonRef}
          onClick={onClose}
          aria-label="Tutup konsultasi"
          className="rounded-full p-1 hover:bg-slate-100"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div role="log" aria-live="polite" className="flex-1 overflow-y-auto bg-slate-50/70 p-4 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-5 ${message.role === "user" ? "ml-auto bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-700"}`}
          >
            <MessageContent message={message} />
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
            <Loader2 size={14} className="animate-spin text-blue-600" />
            Sedang memproses...
          </div>
        )}
        {limitReached && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-bold">Batas chat harian tercapai (10 pesan).</p>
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
            disabled={limitReached || loading}
            aria-label="Tulis pesan konsultasi"
            placeholder="Tulis pesan..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 disabled:bg-slate-100"
          />
          <button
            type="button"
            onClick={() => send()}
            disabled={limitReached || loading || !draft.trim()}
            aria-label="Kirim pesan"
            className="btn-industrial rounded-[4px] bg-blue-600 px-3 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}