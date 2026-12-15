import { useState, useEffect } from "react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { Pill, SectionTitle, Metric, ServiceCard } from "../components/ui/index.jsx";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Gauge,
  Layers3,
  Loader2,
  Printer,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import api from "../lib/api.js";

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
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="blueprint-grid absolute inset-0 opacity-80" />
        <div className="hero-orb pointer-events-none absolute -right-36 -top-20 h-[36rem] w-[48rem]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
          <div>
            <div className="mb-5 flex flex-wrap gap-2">
              <Pill color="slate">PHYSICAL INFRASTRUCTURE</Pill>
              <Pill>ISO 2768-m · ±0.02 mm</Pill>
            </div>
            <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.55rem]">
              Fabrikasi presisi &<br className="hidden sm:block" /> rekayasa{" "}
              <span className="text-blue-600">server fisik.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600">
              Dari braket custom hasil cetak 3D hingga racking dan konfigurasi server onsite. Fokus
              pada hasil terukur, biaya transparan, dan infrastruktur on-premise.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/konsultasi"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Diskusikan kebutuhan <ArrowRight size={17} />
              </Link>
              <Link
                to="/slicing"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:text-blue-700"
              >
                <Layers3 size={17} />
                Coba kalkulator 3D
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200/80 pt-5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600" />
                Hardware disediakan klien
              </span>
              <span className="inline-flex items-center gap-2">
                <Activity size={16} className="text-blue-600" />
                Fokus on-premise
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck size={16} className="text-amber-500" />
                Harga tanpa biaya tersembunyi
              </span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[530px]">
            <div className="absolute inset-8 rounded-full bg-blue-200/50 blur-3xl" />
            <div className="relative rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-card backdrop-blur sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    ARS · TECHNICAL OVERVIEW
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-slate-900">
                    Precision at every layer
                  </p>
                </div>
                <Pill color="green">
                  <i className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  READY
                </Pill>
              </div>
              <div className="grid grid-cols-2 gap-3 py-5">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <Printer className="mb-4 text-blue-600" size={20} />
                  <p className="font-mono text-[10px] uppercase text-slate-400">3D FABRICATION</p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900">
                    PETG · PETG-CF
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">Preset Bambu Lab P2S</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <Server className="mb-4 text-blue-600" size={20} />
                  <p className="font-mono text-[10px] uppercase text-slate-400">SERVER ONSITE</p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900">
                    1U — 4U rackmount
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">Linux · RAID · LACP</p>
                </div>
              </div>
              <div className="rounded-xl bg-slate-950 p-4 text-white">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-wide text-slate-400">
                    QUALITY CONTROL
                  </span>
                  <span className="font-mono text-[10px] text-emerald-400">DIGITAL TELEMETRY</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <Metric value="±0.02" unit="mm" label="TOLERANSI" />
                  <Metric value="100%" unit="" label="TRANSPARANSI" />
                  <Metric value="24/7" unit="" label="STATUS ORDER" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-3 hidden rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-card sm:block">
              <span className="flex items-center gap-2 font-mono text-[10px] font-semibold text-slate-700">
                <CheckCircle2 size={15} className="text-emerald-500" /> ENGINEERED FOR REAL-WORLD
                WORK
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="CAPABILITIES"
          title="Satu partner, dua disiplin rekayasa."
          link={
            <Link
              to="/orders"
              className="hidden items-center gap-1 text-xs font-bold text-blue-600 sm:flex"
            >
              Jelajahi portal <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="grid gap-4 md:grid-cols-3">
          <ServiceCard
            icon={Printer}
            number="01"
            title="Fabrikasi 3D presisi"
            description="Komponen fungsional dan braket custom dengan material teknik dan estimasi biaya terukur."
            tags={["PETG-CF", "ABS", "Gyroid"]}
            to="/slicing"
          />
          <ServiceCard
            icon={Server}
            number="02"
            title="Server onsite & racking"
            description="Instalasi fisik, cable management, konfigurasi Linux, software RAID dan thermal benchmark."
            tags={["1U–4U", "Linux", "LACP"]}
            to="/konsultasi"
          />
          <ServiceCard
            icon={Gauge}
            number="03"
            title="Tracking & quality control"
            description="Pantau milestone pesanan, tiket teknisi, dan telemetri produksi tanpa live camera."
            tags={["QC digital", "SOW", "Invoice"]}
            to="/orders"
          />
        </div>
      </section>
      <ProductRecommender />
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-blue-600">
              CARA KERJA
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950">
              Proses jelas.
              <br />
              Hasil terukur.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
              Mulai dari kebutuhan teknis hingga serah terima pekerjaan, setiap tahapan dirancang
              transparan.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["01", "Konsultasi", "Rumuskan spesifikasi dan ruang lingkup."],
              ["02", "Estimasi", "Tinjau biaya dan jadwal sebelum order."],
              ["03", "Eksekusi & QC", "Pantau progres hingga serah terima."],
            ].map(([n, title, desc]) => (
              <div key={n} className="rounded-xl border border-slate-200 p-5">
                <span className="font-mono text-xs font-bold text-blue-600">{n} / 03</span>
                <h3 className="mt-5 font-display text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-slate-950 p-7 text-white sm:flex-row sm:items-center sm:p-9">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-blue-300">
              SIAP MULAI?
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold">
              Ceritakan kebutuhan teknis Anda.
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Konsultasi awal untuk layanan server onsite dan fabrikasi 3D.
            </p>
          </div>
          <Link
            to="/konsultasi"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-bold text-slate-900 hover:bg-blue-50"
          >
            Hubungi tim ARS <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
