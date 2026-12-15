import { useState, useEffect } from "react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { Pill, SectionTitle, Metric, ServiceCard } from "../components/ui/index.jsx";
import HeroScene from "../components/three/HeroScene.jsx";
import { Link } from "react-router-dom";
import { Gauge, Layers3, Loader2, Printer, Search, Server, Sparkles } from "lucide-react";
import api from "../lib/api.js";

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

function ProductRecommender() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [trending, setTrending] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await api.post("/ai/recommend/3d", { query: trimmed, top_k: 4 });
      setResults(res.data?.data?.recommendations || []);
    } catch (err) {
      setError(err.response?.data?.error || "Gagal mengambil rekomendasi.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadTrending() {
    try {
      setTrendingLoading(true);
      const res = await api.get("/ai/recommend/3d/trending", { params: { top_k: 8 } });
      setTrending(res.data?.data?.recommendations || []);
    } catch (err) {
      setTrendingError(err.response?.data?.error || "Gagal memuat produk trending.");
    } finally {
      setTrendingLoading(false);
    }
  }

  useEffect(() => {
    loadTrending();
  }, []);

  function ProductCard({ item }) {
    return (
      <article
        className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-card flex flex-col justify-between"
      >
        <div>
          {item.thumbnail_url ? (
            <div className="aspect-square mb-3 rounded-lg bg-slate-100 overflow-hidden">
              <img
                src={item.thumbnail_url}
                alt={item.title}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="aspect-square mb-3 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
              <Printer size={32} />
            </div>
          )}
          <div className="flex items-start justify-between gap-2">
            <Pill color={item.recommended_material?.toLowerCase().includes("petg") ? "amber" : "blue"}>
              {item.recommended_material || "PLA"}
            </Pill>
            <span className="font-mono text-[10px] text-slate-400">{item.trend_tier}</span>
          </div>
          <h3 className="mt-2 font-display text-sm font-bold text-slate-900 line-clamp-2">{item.title}</h3>
          <p className="mt-1 text-[11px] text-slate-500">{item.category}</p>
        </div>
        <div className="mt-4 border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-sm font-bold text-slate-900">
              Rp{item.est_price_idr?.toLocaleString("id-ID") || "0"}
            </p>
            <span className="font-mono text-[10px] font-bold text-blue-600">
              {Math.round((item.similarity_score || 0) * 100)}% match
            </span>
          </div>
          <p className="mt-1 text-[10px] text-slate-400">Filamen: ~{item.est_filament_gram?.toFixed(1)}g</p>
        </div>
      </article>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-t border-slate-200" aria-labelledby="recommender-heading">
      <SectionTitle
        eyebrow="AI PRODUCT DISCOVERY"
        id="recommender-heading"
        title="Temukan produk 3D printing yang cocok."
      />
      <p className="-mt-3 mb-6 max-w-2xl text-sm leading-6 text-slate-500">
        Ketik kebutuhan Anda (contoh: fidget spinner, bracket server, pot), AI akan merekomendasikan desain dari katalog ter-indeks.
      </p>

      <div className="mx-auto max-w-3xl">
        <form onSubmit={handleSearch} className="flex gap-3 mb-8">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik kata kunci (contoh: fidget spinner, bracket server, gyro)..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Mencari...
              </>
            ) : (
              <>
                <Search size={16} />
                Cari Produk
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {results.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {results.map((item) => <ProductCard key={item.design_id} item={item} />)}
          </div>
        )}

        {!loading && results.length === 0 && !error && query && (
          <div className="text-center py-8 text-slate-500">
            <Sparkles size={32} className="mx-auto mb-2 text-slate-300" />
            <p>Tidak ada produk cocok untuk "{query}". Coba kata kunci lain.</p>
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-slate-900">Trending Minggu Ini</h3>
            <span className="font-mono text-[10px] text-slate-400">Berdasarkan popularitas download & like</span>
          </div>
          {trendingLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <article key={i} className="rounded-xl border border-slate-200 bg-white p-4 animate-pulse">
                  <div className="aspect-square mb-3 rounded-lg bg-slate-100" />
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </article>
              ))}
            </div>
          ) : trendingError ? (
            <div className="text-center py-8 text-slate-500">
              <p>{trendingError}</p>
            </div>
          ) : trending.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {trending.map((item) => <ProductCard key={item.design_id} item={item} />)}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <Sparkles size={32} className="mx-auto mb-2 text-slate-300" />
              <p>Belum ada data trending.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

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
            <h1 className="ars-hero-in ars-hero-d1 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl 2xl:text-5xl">
              Cetak 3D presisi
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
                <Layers3 size={16} aria-hidden="true" />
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
              <div className="border-b border-slate-200 px-4 py-3 lg:px-5">
                <p className="font-mono text-xs text-slate-500">Spesifikasi teknis</p>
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
      <ProductRecommender />
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-20">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950">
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
              <h2 className="font-display text-2xl font-bold tracking-tight">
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
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:px-8 lg:py-20">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950">
              Layanan teknis dengan ruang lingkup yang jelas.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              PT Andalan Rapi Sejahtera (ARS) menangani cetak 3D fungsional dan
              instalasi server onsite. Kami menyepakati spesifikasi, biaya, dan
              ruang lingkup sebelum pekerjaan dimulai—lalu mencatat progres serta
              pemeriksaan kualitasnya.
            </p>
          </div>
          <dl className="divide-y divide-slate-200 border-y border-slate-200">
            {[
              ["Spesifikasi disepakati tertulis", "Ruang lingkup pekerjaan ditinjau bersama sebelum order dikonfirmasi."],
              ["Biaya diketahui sebelum pekerjaan dimulai", "Biaya cetak mengikuti berat filament hasil slicing; biaya kunjungan instalasi disepakati di muka."],
              ["Pekerjaan on-premise", "Perangkat keras disediakan klien. Data server dan produksi tetap di lokasi, tanpa cloud publik."],
            ].map(([title, description]) => (
              <div key={title} className="grid gap-1 py-5 sm:grid-cols-[minmax(13rem,.8fr)_1.2fr] sm:gap-8">
                <dt className="font-display text-base font-bold tracking-tight text-slate-950">{title}</dt>
                <dd className="text-sm leading-6 text-slate-600">{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </Layout>
  );
}
