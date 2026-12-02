import { ArrowRight, Settings2 } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";

export default function Admin() {
  const jobs = [
    ["BRK-120-03.stl", "PETG-CF · Gyroid 40%", "JKT-P2S-01", "Produksi"],
    ["DUCT-240.step", "ABS · Cubic 35%", "JKT-P2S-02", "Menunggu"],
    ["RACK-CLIP-08.stl", "PETG · Gyroid 50%", "JKT-P2S-01", "QC"],
  ];
  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="OPERATIONS · INTERNAL PREVIEW"
          title="Antrean operasional"
          description="Ringkasan antrean produksi dan telemetri perangkat. Data berikut bersifat contoh antarmuka, bukan feed operasional real-time."
          icon={Settings2}
        />
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="JOB AKTIF" value="08" detail="Antrean produksi" />
          <StatCard label="PRINTER SIAP" value="2 / 3" detail="Status simulasi lokal" />
          <StatCard label="MENUNGGU QC" value="03" detail="Pemeriksaan dimensi" />
          <StatCard label="TEKNISI" value="02" detail="Tersedia untuk dispatch" />
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-display font-bold text-slate-900">Antrean slicing & produksi</h2>
              <p className="mt-1 text-xs text-slate-500">
                Preview data operasional · pembaruan manual
              </p>
            </div>
            <Pill color="amber">DEMO DATA</Pill>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                <tr>
                  {["MODEL CAD", "MATERIAL / INFILL", "UNIT", "STATUS", ""].map((t) => (
                    <th key={t} className="px-5 py-3">
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map(([file, spec, unit, status]) => (
                  <tr key={file}>
                    <td className="px-5 py-4 font-semibold text-slate-800">{file}</td>
                    <td className="px-5 py-4 text-slate-500">{spec}</td>
                    <td className="px-5 py-4 font-mono text-slate-600">{unit}</td>
                    <td className="px-5 py-4">
                      <Pill
                        color={status === "Produksi" ? "blue" : status === "QC" ? "green" : "amber"}
                      >
                        {status.toUpperCase()}
                      </Pill>
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      <ArrowRight size={15} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-900">
          <b>Privasi & akurasi:</b> metrik ditampilkan sebagai telemetri digital. Dashboard ini
          tidak menampilkan live camera dan belum tersambung ke sistem printer.
        </div>
      </div>
    </Layout>
  );
}
