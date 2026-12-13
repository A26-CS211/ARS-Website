import { Layout } from "../components/layout/AppLayout.jsx";
import { Pill, SectionTitle, Metric, ServiceCard } from "../components/ui/index.jsx";
import HeroScene from "../components/three/HeroScene.jsx";
import { Link } from "react-router-dom";
import { Gauge, Layers3, Printer, Server } from "lucide-react";

const TICKER_ITEMS = [
  "Bambu Lab P2S",
  "ISO 2768-m · ±0.02 mm",
  "Gyroid 40%",
  "PETG-CF",
  "1U–4U rackmount",
  "RAID-1 mdadm",
  "LACP 802.3ad",
  "0.20 mm Standard @BBL P2S",
  "Debian 12 headless",
  "Rp 450 / gram",
];

export default function Home() {
  return (
    <Layout>
      <section className="hero-field relative overflow-hidden border-b border-slate-200">
        {/* Layer-line texture: the subject matter itself, at the edge of legibility */}
        <div className="layer-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        {/* Meshing wireframe gears — the fleet's drivetrain, behind the content */}
        <HeroScene />
        <div className="hero-scene-overlay pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:gap-8 lg:px-8 lg:py-16">
          <div className="space-y-4 lg:border-r lg:border-slate-200 lg:pr-12">
            <p className="ars-hero-in flex items-center gap-2 font-mono text-xs text-slate-500">
              <span className="mark-amber h-1.5 w-1.5 rotate-45" aria-hidden="true" />
              PT Andalan Rapi Sejahtera — cetak 3D & instalasi server
            </p>
            <h1 className="ars-hero-in ars-hero-d1 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl 2xl:text-5xl">
              Cetak 3D presisi,
              <span className="mt-1 block text-slate-400">instalasi server di lokasi</span>
            </h1>
            <p className="ars-hero-in ars-hero-d2 max-w-prose text-base leading-7 text-slate-600">
              Kami cetak komponen fungsional di armada Bambu Lab P2S (PETG, PETG-CF, ABS) dan
              pasang server 1U–4U langsung di lokasi Anda. Biaya cetak Rp 450 per gram filament —
              Anda tahu harganya sebelum pesan.
            </p>
            <div className="ars-hero-in ars-hero-d2 flex flex-wrap gap-3">
              <Link
                to="/konsultasi"
                className="btn-industrial rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
              >
                Konsultasi teknis
              </Link>
              <Link
                to="/slicing"
                className="inline-flex items-center gap-2 rounded-[4px] border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <Layers3 size={16} />
                Hitung biaya cetak 3D
              </Link>
            </div>
            <dl className="ars-hero-in ars-hero-d3 mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-[2px] border border-slate-200 bg-slate-200 shadow-card sm:grid-cols-3">
              {[
                ["Toleransi mekanis", "±0.02", "mm · ISO 2768-m"],
                ["Onsite racking", "450rb", "Rp / kunjungan"],
                ["Cetak 3D", "450", "Rp / gram filament"],
              ].map(([label, value, unit]) => (
                <div key={label} className="spec-cell bg-white px-4 py-3">
                  <dt className="font-mono text-[10px] text-slate-500">{label}</dt>
                  <dd className="mt-1 font-mono text-xl font-bold tracking-tight text-slate-950">
                    {value}
                    <span className="ml-1.5 text-[10px] font-medium text-slate-400">{unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="ars-hero-in ars-hero-d3 lg:pl-8">
            {/* The job ticket: machined-edge card with ticket notches */}
            <div className="ticket-edge relative rounded-[2px] border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 lg:px-5">
                <p className="font-mono text-xs text-slate-500">Spesifikasi teknis</p>
                <Pill color="amber">Armada aktif</Pill>
              </div>
              <dl className="divide-y divide-slate-100 px-4 text-sm lg:px-5">
                {[
                  ["Armada cetak 3D", "Bambu Lab P2S"],
                  ["Material teknik", "PETG · PETG-CF · ABS · PLA+ · PC/Nylon"],
                  ["Preset default", "0.20 mm Standard @BBL P2S"],
                  ["Rekomendasi braket rack", "Gyroid 40% — PETG / PETG-CF"],
                  ["Instalasi server", "1U–4U rackmount · cable management"],
                  ["Sistem operasi", "Debian / Ubuntu Server / Rocky Linux"],
                  ["Storage & jaringan", "RAID mdadm · LACP 802.3ad"],
                ].map(([label, value]) => (
                  <div key={label} className="group grid gap-0.5 py-2 transition-colors hover:bg-blue-50/40 sm:grid-cols-[10rem_1fr] sm:gap-4">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="font-mono text-xs font-semibold leading-5 text-slate-900">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-1 border-t border-dashed border-slate-200 px-4 pb-4 pt-3 lg:px-5">
                <div className="grid grid-cols-3 gap-3">
                  <Metric value="±0.02" unit="mm" label="Toleransi QC" />
                  <Metric value="100%" label="Biaya di muka" />
                  <Metric value="24/7" label="Status order" />
                </div>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5 font-mono text-[11px] text-slate-500">
              <li>— Hardware disediakan klien; ARS menyediakan jasa dan keahlian.</li>
              <li>— On-premise saja; tanpa ketergantungan cloud publik.</li>
              <li>— Harga tarif baku; tanpa kode promo.</li>
            </ul>
          </div>
        </div>

        {/* Extrusion ticker: the one orchestrated ambient moment */}
        <div className="relative border-t border-slate-200 bg-slate-50/70">
          <div className="ticker flex overflow-hidden py-2.5" aria-hidden="true">
            <div className="ticker-track flex shrink-0 items-center gap-8 pr-8">
              {TICKER_ITEMS.map((item) => (
                <span key={item} className="flex items-center gap-8 whitespace-nowrap font-mono text-[11px] text-slate-500">
                  {item}
                  <span className="ticker-dot h-1 w-1 rotate-45" />
                </span>
              ))}
            </div>
            <div className="ticker-track flex shrink-0 items-center gap-8 pr-8">
              {TICKER_ITEMS.map((item) => (
                <span key={item} className="flex items-center gap-8 whitespace-nowrap font-mono text-[11px] text-slate-500">
                  {item}
                  <span className="ticker-dot h-1 w-1 rotate-45" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <SectionTitle
          eyebrow="Layanan ARS"
          title="Cetak 3D dan instalasi server."
          link={
            <Link
              to="/orders"
              className="hidden text-sm font-semibold text-blue-600 hover:underline sm:block"
            >
              Buka portal order
            </Link>
          }
        />
        <div className="border-b border-slate-200">
          <ServiceCard
            icon={Printer}
            title="Cetak 3D fungsional"
            description="Komponen dan braket custom dari material teknik. Biaya dihitung dari hasil slicing OrcaSlicer — Rp 450 per gram filament."
            specs={["PETG-CF", "ABS", "Gyroid"]}
            to="/slicing"
            linkLabel="Buka kalkulator cetak"
          />
          <ServiceCard
            icon={Server}
            title="Server onsite & racking"
            description="Pemasangan fisik 1U–4U, cable management, konfigurasi Linux headless, software RAID, dan uji termal di lokasi Anda."
            specs={["1U–4U", "Linux", "LACP"]}
            to="/konsultasi"
            linkLabel="Atur jadwal onsite"
          />
          <ServiceCard
            icon={Gauge}
            title="Pelacakan order & QC"
            description="Milestone pesanan, tiket teknisi, dan telemetri produksi tercatat di portal — tanpa kamera live di area produksi."
            specs={["QC digital", "SOW", "Invoice"]}
            to="/orders"
            linkLabel="Lihat status order"
          />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-20">
          <div>
            <span className="font-mono text-xs text-slate-500">Cara kerja</span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950">
              Alur kerja yang bisa diperiksa.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
              Spesifikasi, estimasi biaya, dan hasil QC tercatat di setiap tahap
              dan bisa dicek ulang di portal.
            </p>
          </div>
          <ol className="divide-y divide-slate-200 border-y border-slate-200">
            {[
              ["01", "Konsultasi", "Spesifikasi dan ruang lingkup pekerjaan disepakati tertulis."],
              ["02", "Estimasi", "Biaya dan jadwal ditinjau sebelum order dikonfirmasi."],
              ["03", "Eksekusi & QC", "Progres dan hasil QC dicatat sampai serah terima."],
            ].map(([n, title, desc]) => (
              <li key={n} className="group grid gap-1 py-5 sm:grid-cols-[4rem_12rem_1fr] sm:items-baseline sm:gap-6">
                <span className="font-mono text-sm font-bold text-blue-600 transition-transform duration-200 group-hover:translate-x-1">{n}</span>
                <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
                <p className="text-sm leading-6 text-slate-600">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="panel-amber-edge relative overflow-hidden rounded-[2px] border border-slate-200 bg-slate-950 p-6 text-white sm:p-8">
          <div className="layer-lines-dark pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-amber-mark font-mono text-xs">Order baru</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
                Kirim spesifikasi Anda, kami hitung biayanya.
              </h2>
              <p className="mt-2 max-w-prose text-sm leading-6 text-slate-400">
                Konsultasi awal gratis untuk server onsite maupun cetak 3D.
                Penjadwalan dan kontrak dilanjutkan lewat WhatsApp.
              </p>
            </div>
            <Link
              to="/konsultasi"
              className="btn-industrial shrink-0 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
            >
              Hubungi tim ARS
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
          <div>
            <span className="font-mono text-xs text-slate-500">Tentang ARS</span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950">
              Bengkel digital dan tim infrastruktur dalam satu atap.
            </h2>
            <p className="mt-4 max-w-prose text-sm leading-7 text-slate-600">
              PT Andalan Rapi Sejahtera (ARS) adalah bengkel teknik di Indonesia yang
              menggabungkan dua layanan: pencetakan 3D fungsional dengan armada
              Bambu Lab P2S, dan instalasi server rak di lokasi klien.
            </p>
            <p className="mt-3 max-w-prose text-sm leading-7 text-slate-600">
              Kami bekerja dengan spesifikasi tertulis dan harga tarif baku. Biaya
              cetak dihitung dari berat filament hasil slicing; biaya kunjungan
              instalasi disepakati di muka. Perangkat keras disediakan klien —
              kami menyediakan jasa, keahlian, dan pencatatan QC.
            </p>
            <p className="mt-3 max-w-prose text-sm leading-7 text-slate-600">
              Semua pekerjaan on-premise: data produksi dan server Anda tidak
              menyentuh cloud publik.
            </p>
          </div>
          <div className="grid content-start gap-px self-start overflow-hidden rounded-[2px] border border-slate-200 bg-slate-200 sm:grid-cols-2">
            {[
              ["Basis", "Indonesia", "Kunjungan onsite terjadwal"],
              ["Armada cetak", "P2S", "Bambu Lab, multi-material"],
              ["Klien", "Bengkel & kantor", "Prototipe hingga server produksi"],
              ["Model kerja", "On-premise", "Tanpa cloud publik"],
            ].map(([label, value, note]) => (
              <div key={label} className="bg-white px-5 py-4">
                <dt className="font-mono text-[10px] text-slate-500">{label}</dt>
                <dd className="mt-1.5 font-display text-lg font-bold tracking-tight text-slate-950">{value}</dd>
                <dd className="mt-1 text-xs text-slate-500">{note}</dd>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
