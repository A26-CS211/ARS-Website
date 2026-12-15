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
      role: "ars",
      text: "Halo, saya ARS Technical Assistant. Saya dapat membantu menyusun estimasi awal untuk layanan server onsite dan fabrikasi 3D. Ceritakan kebutuhan Anda.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isOpen) return null;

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

    setDraft("");
    setMessages((current) => [...current, { role: "user", text: trimmed }]);
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", {
        message: trimmed,
        history: historyPayload,
      });
      const replyText = res.data?.data?.reply || "Maaf, tidak ada respons dari AI.";
      setMessages((current) => [...current, { role: "ars", text: replyText }]);
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Gagal terhubung ke asisten AI.";
      setMessages((current) => [
        ...current,
        { role: "ars", text: `[Error] ${errorMsg}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const userMsgCount = messages.filter((m) => m.role === "user").length;
  const limitReached = userMsgCount >= 10;

  return (
    <div className="fixed bottom-24 right-6 z-50 flex h-[500px] w-96 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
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
            placeholder="Tulis pesan..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400 disabled:bg-slate-100"
          />
          <button
            onClick={() => send()}
            disabled={limitReached || loading || !draft.trim()}
            className="rounded-lg bg-blue-600 px-3 text-white disabled:opacity-50"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}