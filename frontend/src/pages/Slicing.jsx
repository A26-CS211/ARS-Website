import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Layers3, SlidersHorizontal, Upload, Loader2, CheckCircle } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, Field, SummaryRow } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";
import materials from "../features/slicing/data/materials.json";
import presets from "../features/slicing/data/presets.json";
import materialColors from "../features/slicing/data/materialColors.json";

export default function Slicing() {
  const { user } = useAuth();
  const { showAlert } = useFeedbackModal();
  const navigate = useNavigate();

  const [material, setMaterial] = useState(materials[0]);
  const [color, setColor] = useState(materialColors[materials[0]][0]);
  const [preset, setPreset] = useState(presets[0]);
  const [pattern, setPattern] = useState("Gyroid");
  const [infill, setInfill] = useState(40);
  const [fileName, setFileName] = useState("");
  const [fileObject, setFileObject] = useState(null);

  const [slicing, setSlicing] = useState(false);
  const [sliceResult, setSliceResult] = useState(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const handleSlice = async () => {
    if (!fileObject) {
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
      formData.append('file', fileObject);
      formData.append('material', material);
      formData.append('preset', preset);
      formData.append('infill', infill);
      formData.append('pattern', pattern);
      formData.append('color', color);

<<<<<<< Updated upstream
      const token = await getIdToken();
      const response = await fetch('http://localhost:5000/api/slice', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Slicing gagal');
      }

      setSliceResult(data);
    } catch (err) {
      console.error('Slice error:', err);
      setError(err.message || 'Gagal melakukan slicing');
=======
      const response = await api.post('/slice', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSliceResult(response.data);
      setSlicedParameters({ ...currentParameters });
    } catch (err) {
      console.error("Slice error:", err);
      setError(err.response?.data?.error || err.message || "Gagal melakukan slicing");
>>>>>>> Stashed changes
    } finally {
      setSlicing(false);
    }
  };

  const handleCreateOrder = async () => {
    if (!sliceResult || !user) return;

    setCreating(true);
    setError(null);

    try {
<<<<<<< Updated upstream
      const token = await getIdToken();

      // Add to cart instead of creating order directly
      const response = await fetch('http://localhost:5000/api/cart', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          item_type: '3d_printing',
          item_name: fileName,
          price: sliceResult.estimatedCost,
          quantity: 1,
          metadata: {
            file_url: sliceResult.fileUrl,
            material,
            preset,
            infill,
            pattern,
            estimated_time: sliceResult.estimatedTime,
            filament_used: sliceResult.filamentUsed,
            layer_count: sliceResult.layerCount,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal menambahkan ke keranjang');
      }

      showAlert('Berhasil ditambahkan ke keranjang!', { type: "success", title: "Berhasil" });
      navigate('/cart');
    } catch (err) {
      console.error('Add to cart error:', err);
      setError(err.message || 'Gagal menambahkan ke keranjang');
=======
      await api.post('/cart', {
        item_type: "3d_printing",
        item_name: fileName,
        price: sliceResult.estimatedCost,
        quantity: 1,
        metadata: {
          slice_job_id: sliceResult.jobId,
          file_url: sliceResult.fileUrl,
          material,
          preset,
          infill,
          pattern,
          estimated_time: sliceResult.estimatedTime,
          filament_used: sliceResult.filamentUsed,
          layer_count: sliceResult.layerCount,
        },
      });

      showAlert("Berhasil ditambahkan ke keranjang!", { type: "success", title: "Berhasil" });
      navigate("/cart");
    } catch (err) {
      console.error("Add to cart error:", err);
      setError(err.response?.data?.error || err.message || "Gagal menambahkan ke keranjang");
>>>>>>> Stashed changes
    } finally {
      setCreating(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ARS FABRICATION LAB · TOOL 02"
          title="3D Slicing Studio"
          description="Konfigurasikan parameter awal untuk estimasi fabrikasi. Perhitungan bersifat indikatif dan perlu divalidasi setelah file CAD ditinjau."
          icon={Layers3}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">Model CAD</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Unggah file .STL untuk slicing otomatis.
                  </p>
                </div>
                <Pill color="slate">MAX 100 MB</Pill>
              </div>
              <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 text-center transition hover:border-blue-300 hover:bg-blue-50/40">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-blue-600 shadow-sm">
                  {fileObject ? <CheckCircle size={21} /> : <Upload size={21} />}
                </span>
                <span className="mt-3 text-sm font-bold text-slate-800">
                  {fileName || "Pilih file model 3D"}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  Klik untuk memilih .STL atau .3MF
                </span>
                <input
                  type="file"
                  accept=".stl,.3mf"
                  className="sr-only"
                  disabled={slicing || creating}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setFileName(file.name);
                      setFileObject(file);
                      setSliceResult(null);
                      setError(null);
                    }
                  }}
                />
              </label>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Parameter fabrikasi</h2>
              <p className="mt-1 text-xs text-slate-500">
                Preset Bambu Lab A1/P2S · parameter akan digunakan untuk slicing otomatis.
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

          <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
            <div className="flex items-center gap-2 text-blue-300">
              <SlidersHorizontal size={17} />
              <span className="font-mono text-[10px] font-bold tracking-widest">
                {sliceResult ? 'HASIL SLICING' : 'ESTIMASI AWAL'}
              </span>
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">
              {sliceResult ? 'Detail Fabrikasi' : 'Ringkasan konfigurasi'}
            </h2>

            {!sliceResult ? (
              <>
                <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-xs">
                  <SummaryRow label="Material" value={material.split(" ")[0]} />
                  <SummaryRow label="Preset" value={preset.split("@")[0]} />
                  <SummaryRow label="Infill" value={`${pattern} · ${infill}%`} />
                  <SummaryRow label="Berkas CAD" value={fileName || "Belum diunggah"} />
                </div>
                <div className="py-5">
                  <p className="text-xs text-slate-400">Estimasi biaya indikatif</p>
                  <p className="mt-1 font-mono text-3xl font-bold">
                    Rp 0
                  </p>
                  <p className="mt-2 text-[10px] leading-5 text-slate-400">
                    Harga akan dihitung setelah slicing selesai (Rp 450 per gram filament).
                  </p>
                </div>
                <button
                  onClick={handleSlice}
                  disabled={!fileObject || slicing}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500"
                >
                  {slicing ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Memproses slicing...
                    </>
                  ) : (
                    <>
                      Mulai Slicing <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-xs">
                  <SummaryRow label="Waktu print" value={`${sliceResult.estimatedTime} menit`} />
                  <SummaryRow label="Filamen" value={`${sliceResult.filamentUsed}g`} />
                  <SummaryRow label="Layer count" value={sliceResult.layerCount} />
                  <SummaryRow label="Material" value={material.split(" ")[0]} />
                </div>
                <div className="py-5">
                  <p className="text-xs text-slate-400">Biaya produksi (kalkulasi otomatis)</p>
                  <p className="mt-1 font-mono text-3xl font-bold">
                    Rp {sliceResult.estimatedCost.toLocaleString("id-ID")}
                  </p>
                  <p className="mt-2 text-[10px] leading-5 text-slate-400">
                    Berdasarkan hasil slicing aktual. Belum termasuk biaya pengiriman.
                  </p>
                </div>
                <button
                  onClick={handleCreateOrder}
                  disabled={creating}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-bold text-white hover:bg-green-500 disabled:bg-slate-700"
                >
                  {creating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Menambahkan...
                    </>
                  ) : (
                    <>
                      Tambah ke Keranjang <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </>
            )}

            <p className="mt-3 text-center font-mono text-[9px] text-slate-500">
              {sliceResult ? 'HASIL SLICING FINAL' : 'BUKAN PENAWARAN HARGA FINAL'}
            </p>
          </aside>
        </div>
      </div>
    </Layout>
  );
}