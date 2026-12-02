import { ArrowRight, CreditCard } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, SummaryRow } from "../components/ui/index.jsx";
import { WHATSAPP_URL } from "../app/constants.js";

export default function Checkout() {
  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ARS BILLING · ESTIMASI ORDER"
          title="Ringkasan checkout"
          description="Periksa lingkup dan estimasi layanan sebelum menghubungi tim untuk konfirmasi pesanan."
          icon={CreditCard}
        />
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <h2 className="font-display text-lg font-bold text-slate-900">Rincian layanan</h2>
            <p className="mt-1 text-xs text-slate-500">
              Estimasi transparan tanpa kode promo atau diskon.
            </p>
            <div className="mt-5 divide-y divide-slate-100">
              {[
                [
                  "Jasa onsite · racking server 4U",
                  "Instalasi Debian 12 headless, RAID-1, LACP",
                  "Rp 450.000",
                ],
                [
                  "Fabrikasi 3D · bracket PETG",
                  "PETG Technical Black · Gyroid 40% · ±185 g",
                  "Rp 270.000",
                ],
              ].map(([name, desc, price]) => (
                <div key={name} className="flex flex-wrap items-start justify-between gap-3 py-4">
                  <div>
                    <b className="text-sm text-slate-800">{name}</b>
                    <p className="mt-1 text-xs text-slate-500">{desc}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-800">{price}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-900">
              <b>Catatan tanggung jawab:</b> seluruh hardware disediakan oleh klien. Nilai di atas
              adalah estimasi; jadwal dan ruang lingkup dikonfirmasi oleh tim ARS.
            </div>
          </div>
          <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
            <p className="font-mono text-[10px] font-bold tracking-widest text-slate-400">
              TOTAL ESTIMASI
            </p>
            <p className="mt-3 font-mono text-3xl font-bold">Rp 720.000</p>
            <p className="mt-2 text-xs text-slate-400">Belum menjadi invoice atau tagihan final.</p>
            <div className="my-5 border-t border-slate-800" />
            <div className="space-y-3">
              <SummaryRow label="Layanan onsite" value="Rp 450.000" />
              <SummaryRow label="Fabrikasi 3D" value="Rp 270.000" />
              <SummaryRow label="Diskon" value="Tidak ada" />
            </div>
            <a
              href={`${WHATSAPP_URL}?text=Halo%20ARS%2C%20saya%20ingin%20konfirmasi%20estimasi%20layanan%20Rp%20720.000`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500"
            >
              Konfirmasi via WhatsApp <ArrowRight size={15} />
            </a>
            <p className="mt-3 text-center text-[10px] text-slate-500">
              Pembayaran belum diproses di halaman demo.
            </p>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
