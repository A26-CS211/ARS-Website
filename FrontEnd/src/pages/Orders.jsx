import { Link } from "react-router-dom";
import { Activity, ArrowRight, Check, FileText, Package } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, SummaryRow, StatCard } from "../components/ui/index.jsx";

export default function Orders() {
  const steps = [
    "Briefing diterima",
    "Review teknis & estimasi",
    "Produksi / jadwal teknisi",
    "QC & serah terima",
  ];
  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="CLIENT WORKSPACE · ORDER TRACKING"
          title="Riwayat & progres order"
          description="Pantau milestone pekerjaan dan status produksi melalui pembaruan operasional dan telemetri digital."
          icon={Package}
        />
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <StatCard label="ORDER AKTIF" value="02" detail="1 fabrikasi · 1 onsite" />
          <StatCard label="TOTAL TRANSAKSI" value="Rp 1,42 jt" detail="Tercatat di workspace" />
          <StatCard label="QC TERAKHIR" value="Lolos" detail="Pembaruan 24 Nov 2025" />
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">Order ARS-ORD-1082</h2>
              <p className="mt-1 text-xs text-slate-500">
                Bracket server 120 mm · PETG Technical Black
              </p>
            </div>
            <Pill color="blue">DALAM PRODUKSI</Pill>
          </div>
          <div className="grid gap-7 p-5 lg:grid-cols-[1fr_260px] lg:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                {steps.map((s, i) => (
                  <div className="flex flex-1 flex-col items-center text-center" key={s}>
                    <div
                      className={`grid h-8 w-8 place-items-center rounded-full ${i < 2 ? "bg-blue-600 text-white" : "border-2 border-slate-200 bg-white text-slate-400"}`}
                    >
                      {i < 2 ? (
                        <Check size={15} />
                      ) : (
                        <span className="font-mono text-[10px]">{i + 1}</span>
                      )}
                    </div>
                    <span className="mt-2 hidden max-w-24 text-[10px] font-semibold text-slate-500 sm:block">
                      {s}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-7 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-2/3 rounded-full bg-blue-600" />
              </div>
              <div className="mt-6 space-y-4">
                {[
                  ["Briefing", "Spesifikasi diterima dan tervalidasi", "20 Nov 2025 · 09:14"],
                  [
                    "Produksi",
                    "Pencetakan berjalan · telemetry digital aktif",
                    "24 Nov 2025 · 13:20",
                  ],
                  [
                    "QC & serah terima",
                    "Menunggu antrean pemeriksaan dimensi",
                    "Estimasi 25 Nov 2025",
                  ],
                ].map(([title, detail, date], i) => (
                  <div key={title} className="flex gap-3">
                    <span
                      className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full ${i < 2 ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}
                    >
                      {i < 2 ? <Check size={13} /> : <Activity size={13} />}
                    </span>
                    <div className="flex-1 border-b border-slate-100 pb-4">
                      <div className="flex flex-wrap justify-between gap-1">
                        <b className="text-xs text-slate-800">{title}</b>
                        <span className="font-mono text-[9px] text-slate-400">{date}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400">
                RINGKASAN ESTIMASI
              </p>
              <div className="mt-4 space-y-3 text-xs">
                <SummaryRow label="Fabrikasi bracket" value="Rp 270.000" />
                <SummaryRow label="Material" value="PETG · 185 g" />
                <SummaryRow label="Preset" value="0.20mm Standard" />
              </div>
              <div className="mt-4 border-t border-slate-200 pt-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold text-emerald-700">
                  <Activity size={13} />
                  Sensor digital · aktif
                </div>
                <p className="mt-2 text-[10px] leading-5 text-slate-500">
                  Status diperbarui melalui telemetri. Tidak ada tayangan kamera live.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/ticket"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Lihat tiket teknisi <ArrowRight size={14} />
          </Link>
          <Link
            to="/invoice"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Buka invoice <FileText size={14} />
          </Link>
        </div>
      </div>
    </Layout>
  );
}
