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
      text: "Halo, saya asisten teknis ARS. Jelaskan kebutuhan Anda — misalnya ukuran rack, jumlah server, atau komponen yang mau dicetak — dan saya bantu susun estimasi awalnya.",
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
          eyebrow="Konsultasi · preview"
          title="Konsultasi teknis"
          description="Tanya-jawab awal untuk layanan server onsite dan cetak 3D. Jawaban di halaman ini contoh antarmuka, belum terhubung ke layanan AI."
          icon={MessageCircle}
        />
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <section className="overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-[4px] border border-slate-200 bg-blue-50 text-blue-600">
                  <Cpu size={19} />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold tracking-tight text-slate-950">
                    Asisten teknis ARS
                  </h2>
                  <p className="mt-0.5 font-mono text-[10px] text-emerald-600">Mode preview</p>
                </div>
              </div>
              <Pill color="slate">
                {Math.max(0, 5 - messages.filter((m) => m.role === "user").length)} giliran
              </Pill>
            </div>
            <div className="flex min-h-[380px] flex-col gap-4 bg-slate-50/70 p-4 sm:p-6">
              {messages.map((message, i) => (
                <div
                  key={i}
                  className={`max-w-[88%] rounded-[4px] px-4 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-700"}`}
                >
                  <span className="mb-1 block font-mono text-[10px] opacity-60">
                    {message.role === "user" ? "Anda" : "ARS · demo"}
                  </span>
                  {message.text}
                </div>
              ))}
              {limitReached && (
                <div className="rounded-[4px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <b>Batas preview tercapai.</b> Hubungi ARS lewat WhatsApp untuk melanjutkan.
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
                  className="min-w-0 flex-1 rounded-[4px] border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30 disabled:bg-slate-100"
                />
                <button
                  onClick={() => send()}
                  disabled={limitReached || !draft.trim()}
                  className="btn-industrial inline-flex items-center gap-2 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Kirim <ArrowRight size={15} />
                </button>
              </div>
              <p className="mt-2 font-mono text-[10px] text-slate-400">
                Hindari membagikan kata sandi atau informasi rahasia melalui formulir ini.
              </p>
            </div>
          </section>
          <aside className="space-y-4">
            <div className="rounded-[2px] border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <h3 className="font-display font-bold tracking-tight text-slate-950">Mulai dari topik</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Pilih pertanyaan untuk melihat contoh respons.
              </p>
              <div className="mt-4 space-y-2">
                {suggestionPrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    disabled={limitReached}
                    className="flex w-full items-center justify-between gap-2 rounded-[4px] border border-slate-200 bg-white p-3 text-left text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {p}
                    <ArrowRight size={14} className="shrink-0 text-blue-600" />
                  </button>
                ))}
              </div>
            </div>
            <div className="panel-amber-edge rounded-[2px] bg-slate-950 p-6 text-white">
              <Headphones size={20} className="text-amber-mark" />
              <h3 className="mt-3 font-display font-bold tracking-tight">Butuh diskusi langsung?</h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Tim ARS siap untuk site survey dan penawaran resmi.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-[4px] bg-white px-3 py-2.5 text-xs font-bold text-slate-900"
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
