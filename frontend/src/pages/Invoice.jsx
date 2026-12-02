import { Cpu, FileText } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, Info, SummaryRow } from "../components/ui/index.jsx";

export default function Invoice() {
  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ARS BILLING · DOCUMENT CENTER"
          title="Faktur & dokumen invoice"
          description="Preview format dokumen resmi untuk transaksi yang telah dikonfirmasi."
          icon={FileText}
        />
        <article className="print-card rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-5 border-b-2 border-slate-900 pb-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-600 text-white">
                  <Cpu size={20} />
                </span>
                <div>
                  <h2 className="font-display font-bold text-slate-950">
                    PT ANDALAN RAPI SEJAHTERA
                  </h2>
                  <p className="font-mono text-[9px] text-slate-500">
                    PRECISION ENGINEERING · IT OPERATIONS
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-5 text-slate-500">
                Dokumen transaksi digital
                <br />
                Jakarta, Indonesia
              </p>
            </div>
            <div className="text-left sm:text-right">
              <Pill color="green">LUNAS</Pill>
              <p className="mt-3 font-mono text-xs text-slate-500">INVOICE NO.</p>
              <p className="font-mono text-sm font-bold text-slate-900">ARS-INV-2025-1082</p>
              <p className="mt-1 text-xs text-slate-500">24 November 2025</p>
            </div>
          </div>
          <div className="grid gap-5 py-6 sm:grid-cols-2">
            <Info label="Ditagihkan kepada" value="PT Data Integra Nusantara" />
            <Info label="Referensi order" value="ARS-ORD-1082" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-xs">
              <thead className="border-y border-slate-200 font-mono text-[9px] text-slate-400">
                <tr>
                  <th className="py-3">DESKRIPSI</th>
                  <th className="py-3">DETAIL</th>
                  <th className="py-3 text-right">JUMLAH</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-4 font-semibold text-slate-800">Jasa racking server onsite</td>
                  <td className="py-4 text-slate-500">4U · Linux · RAID-1</td>
                  <td className="py-4 text-right font-mono">Rp 450.000</td>
                </tr>
                <tr>
                  <td className="py-4 font-semibold text-slate-800">Fabrikasi bracket 3D</td>
                  <td className="py-4 text-slate-500">PETG · Gyroid 40%</td>
                  <td className="py-4 text-right font-mono">Rp 270.000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="ml-auto mt-5 max-w-xs space-y-3 border-t border-slate-200 pt-4 text-xs">
            <SummaryRow label="Subtotal" value="Rp 720.000" />
            <SummaryRow label="Diskon" value="Rp 0" />
            <div className="flex justify-between border-t border-slate-200 pt-3 font-bold text-slate-950">
              <span>Total</span>
              <span className="font-mono">Rp 720.000</span>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <p className="max-w-md text-[10px] leading-5 text-slate-400">
              Arsip ini adalah preview UI. Faktur valid hanya diterbitkan oleh sistem billing resmi
              setelah pembayaran dikonfirmasi.
            </p>
            <button
              className="no-print inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              onClick={() => window.print()}
            >
              <FileText size={14} />
              Cetak preview
            </button>
          </div>
        </article>
      </div>
    </Layout>
  );
}
