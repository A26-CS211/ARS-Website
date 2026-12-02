import { useState } from "react";
import { ArrowRight, Cpu, Headphones, MessageCircle } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill } from "../components/ui/index.jsx";
import { WHATSAPP_URL } from "../app/constants.js";

const suggestionPrompts = [
  "Rekomendasi konfigurasi server 4U",
  "Pola infill untuk braket server",
  "Apa saja yang perlu disiapkan untuk onsite?",
];

export default function Consultation() {
  const [messages, setMessages] = useState([
    {
      role: "ars",
      text: "Halo, saya ARS Technical Assistant. Saya dapat membantu menyusun estimasi awal untuk layanan server onsite dan fabrikasi 3D. Ceritakan kebutuhan Anda.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const replies = [
    "Untuk server 4U, ruang lingkup dapat mencakup pemasangan rackmount, cable management, instalasi Linux headless, konfigurasi software RAID, dan uji termal. Biaya dasar racking 4U adalah Rp 450.000 per kunjungan. Seluruh hardware disediakan oleh klien.",
    "Untuk braket server, rekomendasi awal adalah material PETG atau PETG-CF dengan pola Gyroid 40% dan preset 0.20mm Standard @BBL P2S. Parameter akhir perlu disesuaikan dengan geometri dan beban aktual.",
    "Siapkan server dan seluruh komponennya, akses lokasi, kebutuhan sistem operasi dan jaringan, serta jadwal kunjungan. Tim ARS tidak menyediakan atau menjual hardware.",
  ];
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
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ARS TECHNICAL DESK · PREVIEW"
          title="Konsultasi teknis"
          description="Alur konsultasi awal untuk layanan server onsite dan fabrikasi presisi. Respons di halaman ini adalah contoh antarmuka, belum terhubung dengan layanan AI."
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
                  <p className="mt-0.5 font-mono text-[10px] text-emerald-600">● PREVIEW MODE</p>
                </div>
              </div>
              <Pill color="slate">
                {Math.max(0, 5 - messages.filter((m) => m.role === "user").length)} GILIRAN
              </Pill>
            </div>
            <div className="flex min-h-[380px] flex-col gap-4 bg-slate-50/70 p-4 sm:p-6">
              {messages.map((message, i) => (
                <div
                  key={i}
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto rounded-br-sm bg-blue-600 text-white" : "rounded-bl-sm border border-slate-200 bg-white text-slate-700"}`}
                >
                  <span className="mb-1 block font-mono text-[9px] font-bold uppercase tracking-wider opacity-60">
                    {message.role === "user" ? "Anda" : "ARS ASSISTANT · DEMO"}
                  </span>
                  {message.text}
                </div>
              ))}
              {limitReached && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <b>Batas preview tercapai.</b> Hubungi tim dispatch untuk diskusi lanjutan.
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
                  disabled={limitReached}
                  placeholder="Tulis kebutuhan teknis Anda..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />
                <button
                  onClick={() => send()}
                  disabled={limitReached || !draft.trim()}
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
