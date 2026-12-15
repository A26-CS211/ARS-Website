import { useState } from "react";
import { ArrowRight, Cpu, Headphones, Loader2, MessageCircle } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill } from "../components/ui/index.jsx";
import { WHATSAPP_URL } from "../app/constants.js";
import api from "../lib/api.js";
import ReactMarkdown from "react-markdown";

const suggestionPrompts = [
  "Rekomendasi konfigurasi server 4U",
  "Pola infill untuk braket server",
  "Apa saja yang perlu disiapkan untuk onsite?",
];

function MessageContent({ message }) {
  if (message.role === "user") {
    return <span>{message.text}</span>;
  }
  return (
    <div className="prose prose-sm max-w-none text-slate-700">
      <ReactMarkdown
        components={{
          p: ({ children, ...props }) => <p {...props} className="mb-2 last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className="font-bold">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          code: ({ children }) => <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>,
          pre: ({ children }) => <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto text-sm"><code>{children.props.children}</code></pre>,
          ul: ({ children }) => <ul className="list-disc list-inside space-y-1 mb-2">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 mb-2">{children}</ol>,
          a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline hover:text-blue-700">{children}</a>,
        }}
      >
        {message.text}
      </ReactMarkdown>
    </div>
  );
}

export default function Consultation() {
  const [messages, setMessages] = useState([
    {
      role: "ars",
      text: "Halo, saya ARS Technical Assistant. Saya dapat membantu menyusun estimasi awal untuk layanan server onsite dan fabrikasi 3D. Ceritakan kebutuhan Anda.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(text = draft) {
    const trimmed = text.trim();
    if (!trimmed || loading || messages.filter((m) => m.role === "user").length >= 10) return;

    setDraft("");
    setMessages((current) => [...current, { role: "user", text: trimmed }]);
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", { message: trimmed });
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

  const limitReached = messages.filter((m) => m.role === "user").length >= 10;
  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ARS TECHNICAL DESK · LIVE AI"
          title="Konsultasi teknis"
          description="Alur konsultasi interaktif dengan ARS Technical Assistant untuk layanan server onsite dan fabrikasi presisi."
          icon={MessageCircle}
        />
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-blue-600">
                  <Cpu size={19} />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    ARS Technical Assistant
                  </h2>
                  <p className="mt-0.5 font-mono text-[10px] text-emerald-600">● AI CONNECTED</p>
                </div>
              </div>
              <Pill color="slate">
                {Math.max(0, 10 - messages.filter((m) => m.role === "user").length)} GILIRAN
              </Pill>
            </div>
            <div className="flex min-h-[380px] flex-col gap-4 bg-slate-50/70 p-4 sm:p-6">
              {messages.map((message, i) => (
                <div
                  key={i}
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto rounded-br-sm bg-blue-600 text-white" : "rounded-bl-sm border border-slate-200 bg-white text-slate-700"}`}
                >
                  <span className="mb-1 block font-mono text-[9px] font-bold uppercase tracking-wider opacity-60">
                    {message.role === "user" ? "Anda" : "ARS ASSISTANT"}
                  </span>
                  <MessageContent message={message} />
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 w-fit">
                  <Loader2 size={16} className="animate-spin text-blue-600" />
                  Sedang memproses...
                </div>
              )}
              {limitReached && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <b>Batas sesi tercapai.</b> Hubungi tim dispatch untuk diskusi lanjutan.
                  <a
                    className="mt-3 inline-flex items-center gap-2 font-bold text-amber-900 underline"
                    href={`${WHATSAPP_URL}?text=Halo%20Tim%20Dispatch%20ARS%2C%20saya%20ingin%20melanjutkan%20konsultasi`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Lanjutkan via WhatsApp <ArrowRight size={15} />
                  </a>
                </div>
              )}
            </div>
            <div className="border-t border-slate-100 p-4">
              <div className="flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  disabled={limitReached || loading}
                  placeholder="Tulis kebutuhan teknis Anda..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />
                <button
                  onClick={() => send()}
                  disabled={limitReached || loading || !draft.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Kirim <ArrowRight size={15} />
                </button>
              </div>
              <p className="mt-2 text-[10px] text-slate-400">
                Hindari membagikan kata sandi atau informasi rahasia melalui formulir ini.
              </p>
            </div>
          </section>
          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-display font-bold text-slate-900">Mulai dari topik</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Pilih pertanyaan untuk melihat contoh respons.
              </p>
              <div className="mt-4 space-y-2">
                {suggestionPrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    disabled={limitReached}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-left text-xs font-semibold text-slate-700 hover:border-blue-200 hover:bg-blue-50 disabled:opacity-50"
                  >
                    {p}
                    <ArrowRight size={14} className="shrink-0 text-blue-600" />
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950 p-5 text-white">
              <Headphones size={20} className="text-blue-300" />
              <h3 className="mt-3 font-display font-bold">Butuh diskusi langsung?</h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Hubungi tim Dispatch ARS untuk site survey atau penawaran resmi.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 text-xs font-bold text-slate-900"
              >
                Hubungi WhatsApp <ArrowRight size={14} />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
