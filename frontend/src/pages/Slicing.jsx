import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Layers3, SlidersHorizontal, Upload } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, Field, SummaryRow } from "../components/ui/index.jsx";
import materials from "../features/slicing/data/materials.json";
import presets from "../features/slicing/data/presets.json";
import materialColors from "../features/slicing/data/materialColors.json";

export default function Slicing() {
  const [material, setMaterial] = useState(materials[0]);
  const [color, setColor] = useState(materialColors[materials[0]][0]);

  const [preset, setPreset] = useState(presets[0]);
  const [pattern, setPattern] = useState("Gyroid");
  const [infill, setInfill] = useState(40);
  const [fileName, setFileName] = useState("");
  const estimated = useMemo(
    () => Math.round(120000 + infill * 3750 + (material.includes("CF") ? 65000 : 0)),
    [infill, material],
  );
  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ARS FABRICATION LAB · TOOL 02"
          title="3D Slicing Studio"
          description="Konfigurasikan parameter awal untuk estimasi fabrikasi. Perhitungan bersifat indikatif dan perlu divalidasi setelah file CAD ditinjau."
          icon={Layers3}
        />
        <div className="grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">Model CAD</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Unggah file .STL atau .STEP untuk ditinjau.
                  </p>
                </div>
                <Pill color="slate">MAX 50 MB</Pill>
              </div>
              <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 text-center transition hover:border-blue-300 hover:bg-blue-50/40">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-blue-600 shadow-sm">
                  <Upload size={21} />
                </span>
                <span className="mt-3 text-sm font-bold text-slate-800">
                  {fileName || "Pilih file model 3D"}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  Klik untuk memilih .STL atau .STEP
                </span>
                <input
                  type="file"
                  accept=".stl,.step,.stp"
                  className="sr-only"
                  onChange={(event) => setFileName(event.target.files?.[0]?.name || "")}
                />
              </label>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Parameter fabrikasi</h2>
              <p className="mt-1 text-xs text-slate-500">
                Preset resmi Bambu Lab P2S · tanpa opsi support/brim pelanggan.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Material">
                  <select value={material} onChange={(e) => {
                    const newMaterial = e.target.value;
                    setMaterial(newMaterial);
                    setColor(materialColors[newMaterial][0]);
                  }}>
                    {materials.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Layer preset">
                  <select value={preset} onChange={(e) => setPreset(e.target.value)}>
                    {presets.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Warna">
                  <select value={color} onChange={(e) => setColor(e.target.value)}>
                    {materialColors[material].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Pola infill">
                  <select value={pattern} onChange={(e) => setPattern(e.target.value)}>
                    {["Gyroid", "Honeycomb", "Cubic", "Solid"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Densitas infill</label>
                    <span className="font-mono text-xs font-bold text-blue-600">{infill}%</span>
                  </div>
                  <input
                    className="range-input w-full"
                    type="range"
                    min="15"
                    max="100"
                    step="5"
                    value={infill}
                    onChange={(e) => setInfill(Number(e.target.value))}
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                    <span>15%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
            <div className="flex items-center gap-2 text-blue-300">
              <SlidersHorizontal size={17} />
              <span className="font-mono text-[10px] font-bold tracking-widest">ESTIMASI AWAL</span>
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">Ringkasan konfigurasi</h2>
            <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-xs">
              <SummaryRow label="Material" value={material.split(" ")[0]} />
              <SummaryRow label="Preset" value={preset.split("@")[0]} />
              <SummaryRow label="Infill" value={`${pattern} · ${infill}%`} />
              <SummaryRow label="Berkas CAD" value={fileName || "Belum diunggah"} />
            </div>
            <div className="py-5">
              <p className="text-xs text-slate-400">Estimasi biaya indikatif</p>
              <p className="mt-1 font-mono text-3xl font-bold">
                Rp {estimated.toLocaleString("id-ID")}
              </p>
              <p className="mt-2 text-[10px] leading-5 text-slate-400">
                Belum termasuk validasi geometri dan biaya pengiriman. Estimasi dapat berubah
                setelah review teknis.
              </p>
            </div>
            <Link
              to="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500"
            >
              Lanjutkan konsultasi <ArrowRight size={16} />
            </Link>
            <p className="mt-3 text-center font-mono text-[9px] text-slate-500">
              BUKAN PENAWARAN HARGA FINAL
            </p>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
