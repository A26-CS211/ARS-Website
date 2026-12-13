import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layers3, Upload, Loader2, CheckCircle, X } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, Field, SummaryRow } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";
import materials from "../features/slicing/data/materials.json";
import presets from "../features/slicing/data/presets.json";
import materialColors from "../features/slicing/data/materialColors.json";
import ModelPreview from "../features/slicing/components/ModelPreview.jsx";

const MAX_MODELS = 10;

export default function Slicing() {
  const { user } = useAuth();
  const { showAlert } = useFeedbackModal();
  const navigate = useNavigate();

  const [material, setMaterial] = useState(materials[0]);
  const [color, setColor] = useState(materialColors[materials[0]][0]);
  const [preset, setPreset] = useState(presets[0]);
  const [pattern, setPattern] = useState("Cubic");
  const [infill, setInfill] = useState(15);
  const [files, setFiles] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [slicing, setSlicing] = useState(false);
  const [sliceResult, setSliceResult] = useState(null);
  const [slicedParameters, setSlicedParameters] = useState(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const activeFile = files[activeIndex] || null;
  const fileNames = files.map((file) => file.name);
  // The item name mirrors the backend's display name: "base.stl +2".
  const modelLabel = fileNames.length === 0
    ? ""
    : fileNames.length === 1
      ? fileNames[0]
      : `${fileNames[0]} +${fileNames.length - 1}`;

  const currentParameters = {
    material,
    preset,
    infill,
    pattern,
    color,
    models: fileNames.join("|"),
  };
  const isSliceCurrent = sliceResult && slicedParameters && Object.keys(currentParameters)
    .every((key) => currentParameters[key] === slicedParameters[key]);

  const resetResult = () => {
    setSliceResult(null);
    setSlicedParameters(null);
  };

  const addFiles = (incoming) => {
    if (!incoming || incoming.length === 0) return;

    // Refuse the whole pick rather than silently slicing a partial set: the
    // price and plate count would cover models the customer never gets.
    if (files.length + incoming.length > MAX_MODELS) {
      setError(`Maksimal ${MAX_MODELS} model per satu kali slicing`);
      return;
    }

    setError(null);
    setFiles((previous) => [...previous, ...incoming]);
    if (files.length === 0) setActiveIndex(0);
    resetResult();
  };

  const removeFile = (index) => {
    const next = files.filter((_, position) => position !== index);
    setFiles(next);
    setActiveIndex((previous) => Math.min(previous, Math.max(next.length - 1, 0)));
    setError(null);
    resetResult();
  };

  const printTime =
    sliceResult?.estimatedTimeFormatted ||
    (sliceResult?.estimatedTimeMinutes != null
      ? `${sliceResult.estimatedTimeMinutes} menit`
      : sliceResult?.estimatedTime != null
        ? `${sliceResult.estimatedTime} menit`
        : null);

  const handleSlice = async () => {
    if (files.length === 0) {
      setError("Pilih file STL terlebih dahulu");
      return;
    }

    if (!user) {
      setError("Login terlebih dahulu");
      return;
    }

    setSlicing(true);
    setError(null);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      formData.append("material", material);
      formData.append("preset", preset);
      formData.append("infill", infill);
      formData.append("pattern", pattern);
      formData.append("color", color);

      const response = await api.post('/slice', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSliceResult(response.data);
      setSlicedParameters({ ...currentParameters });
    } catch (err) {
      console.error("Slice error:", err);
      setError(err.response?.data?.error || err.message || "Gagal melakukan slicing");
    } finally {
      setSlicing(false);
    }
  };

  const handleCreateOrder = async () => {
    if (!sliceResult || !user) return;

    setCreating(true);
    setError(null);

    try {
      await api.post('/cart', {
        item_type: "3d_printing",
        item_name: modelLabel,
        price: sliceResult.estimatedCost,
        quantity: 1,
        metadata: {
          slice_job_id: sliceResult.jobId,
          file_url: sliceResult.fileUrl,
          material,
          color,
          preset,
          infill,
          pattern,
          estimated_time: sliceResult.estimatedTime,
          filament_used: sliceResult.filamentUsed,
          layer_count: sliceResult.layerCount,
          model_count: sliceResult.modelCount || files.length,
          plate_count: sliceResult.plateCount || 1,
          file_names: fileNames,
        },
      });
      showAlert("Berhasil ditambahkan ke keranjang!", { type: "success", title: "Berhasil" });
      navigate("/cart");
    } catch (err) {
      console.error("Add to cart error:", err);
      setError(err.response?.data?.error || err.message || "Gagal menambahkan ke keranjang");
    } finally {
      setCreating(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="Estimasi cetak 3D"
          title="Kalkulator cetak 3D"
          description="Atur parameter cetak dan unggah file CAD; biaya dihitung otomatis dari hasil slicing. Harga final dikonfirmasi setelah file ditinjau teknisi."
          icon={Layers3}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-5">
            <div className="rounded-[2px] border border-slate-200 bg-white p-5 pb-6 sm:p-6 sm:pb-8">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">Model CAD</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Unggah 1–{MAX_MODELS} file .STL atau .3MF; model disusun otomatis dalam satu plate.
                  </p>
                </div>
                <Pill color="slate">MAX {MAX_MODELS} MODEL</Pill>
              </div>
              <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-[2px] border border-dashed border-slate-300 bg-slate-50/70 px-4 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/40">
                <span className="grid h-12 w-12 place-items-center rounded-[2px] border border-slate-200 bg-white text-blue-600">
                  {files.length > 0 ? <CheckCircle size={21} /> : <Upload size={21} />}
                </span>
                <span className="mt-3 text-sm font-bold text-slate-800">
                  {modelLabel || "Pilih file model 3D"}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {files.length > 0
                    ? `${files.length} model dipilih · klik untuk menambah lagi`
                    : "Klik untuk memilih .STL atau .3MF"}
                </span>
                <input
                  type="file"
                  accept=".stl,.3mf"
                  multiple
                  aria-label="Pilih file model 3D"
                  className="sr-only"
                  disabled={slicing || creating}
                  onChange={(event) => {
                    addFiles(Array.from(event.target.files || []));
                    event.target.value = "";
                  }}
                />
              </label>
              {files.length > 0 && (
                <ul aria-label="Daftar model" className="mt-3 space-y-1">
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${index}`}
                      className={`flex items-center justify-between gap-2 rounded-[2px] border px-3 py-2 text-xs ${
                        index === activeIndex
                          ? "border-blue-300 bg-blue-50/60"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        className="flex-1 truncate text-left font-mono text-slate-700"
                        title={file.name}
                      >
                        {file.name}
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${file.name}`}
                        disabled={slicing || creating}
                        onClick={() => removeFile(index)}
                        className="grid h-6 w-6 shrink-0 place-items-center rounded-[2px] text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {activeFile && <ModelPreview file={activeFile} />}
            </div>

            <div className="rounded-[2px] border border-slate-200 bg-white p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Parameter cetak</h2>
              <p className="mt-1 text-xs text-slate-500">
                Preset Bambu Lab P2S · dipakai apa adanya untuk slicing otomatis.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Material">
                  <select
                    value={material}
                    disabled={slicing || creating}
                    onChange={(e) => {
                      const newMaterial = e.target.value;
                      setMaterial(newMaterial);
                      setColor(materialColors[newMaterial][0]);
                    }}
                  >
                    {materials.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Layer preset">
                  <select
                    value={preset}
                    disabled={slicing || creating}
                    onChange={(e) => setPreset(e.target.value)}
                  >
                    {presets.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Warna">
                  <select
                    value={color}
                    disabled={slicing || creating}
                    onChange={(e) => setColor(e.target.value)}
                  >
                    {materialColors[material].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Pola infill">
                  <select
                    value={pattern}
                    disabled={slicing || creating}
                    onChange={(e) => setPattern(e.target.value)}
                  >
                    {["Gyroid", "Honeycomb", "Cubic", "Grid"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <div className="sm:col-span-2">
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
                    disabled={slicing || creating}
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

          <aside className="h-fit rounded-[2px] bg-slate-950 p-6 text-white">
            <p className="font-mono text-xs text-slate-400">
              {isSliceCurrent ? "Hasil slicing" : "Estimasi awal"}
            </p>
            <h2 className="mt-5 font-display text-2xl font-bold">
              {isSliceCurrent ? "Detail cetak" : "Ringkasan konfigurasi"}
            </h2>

            {!isSliceCurrent ? (
              <>
                {sliceResult && (
                  <div className="mt-4 rounded-[2px] border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-5 text-amber-100">
                    Parameter cetak berubah. Slice ulang sebelum menambahkan model ke keranjang.
                  </div>
                )}
                <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-xs">
                  <SummaryRow label="Material" value={material.split(" ")[0]} />
                  <SummaryRow label="Warna" value={color} />
                  <SummaryRow label="Preset" value={preset.split("@")[0]} />
                  <SummaryRow label="Infill" value={`${pattern} · ${infill}%`} />
                  <SummaryRow label="Berkas CAD" value={modelLabel || "Belum diunggah"} />
                </div>
                <div className="py-5">
                  <p className="text-xs text-slate-400">Estimasi biaya indikatif</p>
                  <p className="mt-1 font-mono text-3xl font-bold">Rp 0</p>
                  <p className="mt-2 text-[10px] leading-5 text-slate-400">
                    Harga akan dihitung setelah slicing selesai (Rp 450 per gram filament).
                  </p>
                </div>
                <button
                  onClick={handleSlice}
                  disabled={files.length === 0 || slicing}
                  className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-blue-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500"
                >
                  {slicing ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Memproses slicing…
                    </>
                  ) : (
                    (sliceResult ? "Slice ulang" : "Mulai slicing")
                  )}
                </button>
              </>
            ) : (
              <div key={sliceResult.jobId || "result"} className="ars-result-in">
                <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-xs">
                  <SummaryRow label="Estimasi waktu print" value={printTime || "Tidak tersedia"} />
                  <SummaryRow label="Filamen" value={`${sliceResult.filamentUsed}g`} />
                  <SummaryRow label="Layer count" value={sliceResult.layerCount} />
                  <SummaryRow label="Jumlah model" value={`${sliceResult.modelCount || files.length} model`} />
                  <SummaryRow label="Jumlah plate" value={`${sliceResult.plateCount || 1} plate`} />
                  <SummaryRow label="Material" value={material.split(" ")[0]} />
                  <SummaryRow label="Warna" value={color} />
                </div>
                {sliceResult.plateCount > 1 && (
                  <div className="mt-4 rounded-[2px] border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-5 text-amber-100">
                    Model tidak muat dalam satu plate — file berisi {sliceResult.plateCount} plate dan
                    dicetak berurutan.
                  </div>
                )}
                <div className="py-5">
                  <p className="text-xs text-slate-400">Biaya cetak (Rp 450 per gram)</p>
                  <p className="mt-1 font-mono text-3xl font-bold text-blue-400">
                    Rp {sliceResult.estimatedCost.toLocaleString("id-ID")}
                  </p>
                  <p className="mt-2 text-[10px] leading-5 text-slate-400">
                    Estimasi berdasarkan hasil slicing OrcaSlicer. Waktu aktual dapat berbeda
                    tergantung kondisi printer.
                  </p>
                </div>
                <button
                  onClick={handleCreateOrder}
                  disabled={creating}
                  className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-green-700 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-green-600 disabled:bg-slate-700"
                >
                  {creating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Menambahkan…
                    </>
                  ) : (
                    "Tambah ke keranjang"
                  )}
                </button>
              </div>
            )}

            <p className="mt-3 font-mono text-[10px] text-slate-500">
              {isSliceCurrent
                ? "Hasil slicing OrcaSlicer — parameter terkunci"
                : "Parameter belum dislicing"}
            </p>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
