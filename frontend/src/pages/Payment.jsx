import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Banknote, CheckCircle2, Upload } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

const API_URL = "http://localhost:5000";

export default function Payment() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const { user, getIdToken } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [note, setNote] = useState("");
  const [proof, setProof] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const loadInvoice = useCallback(async () => {
    if (!user) return;
    try {
      const token = await getIdToken();
      const response = await fetch(`${API_URL}/api/invoices/${invoiceId}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Invoice tidak ditemukan");
      setInvoice(data.invoice);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getIdToken, invoiceId, user]);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadInvoice();
  }, [loadInvoice]);

  const submitProof = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const token = await getIdToken();
      const response = await fetch(`${API_URL}/api/invoices/${invoiceId}/proof`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_note: note,
          payment_proof_url: proof ? `simulated://transfer-proof/${proof.name}` : "simulated://transfer-proof",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Bukti transfer gagal dikirim");
      setInvoice(data.invoice);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><div className="mx-auto max-w-3xl px-4 py-10 text-center text-slate-500">Memuat invoice...</div></Layout>;

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <button type="button" onClick={() => navigate("/invoice")} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft size={15} />Kembali ke invoice</button>
        <PageHeading eyebrow="PAYMENT · SIMULASI" title="Pembayaran manual" description="Gunakan alur transfer simulasi untuk pengujian. Pembayaran baru dianggap selesai setelah diverifikasi admin." icon={Banknote} />
        {error && <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
        {invoice && <div className="grid gap-5 md:grid-cols-[1fr_320px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5"><div><p className="font-mono text-xs text-slate-400">{invoice.invoice_number}</p><h2 className="mt-1 font-display text-xl font-bold text-slate-900">{invoice.item_name}</h2><p className="mt-1 text-xs text-slate-500">Order {invoice.order_number}</p></div><Pill color={invoice.status === "paid" ? "green" : invoice.status === "pending_verification" ? "amber" : invoice.status === "rejected" ? "red" : "blue"}>{invoice.status === "pending_verification" ? "MENUNGGU VERIFIKASI" : invoice.status.toUpperCase()}</Pill></div>
            <p className="mt-5 text-xs text-slate-500">Total tagihan</p><p className="mt-1 font-mono text-3xl font-bold text-slate-900">Rp {Number(invoice.amount).toLocaleString("id-ID")}</p>
            {invoice.status === "pending_verification" && <div className="mt-6 flex gap-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-800"><CheckCircle2 className="shrink-0" size={18} />Bukti transfer sudah dikirim dan menunggu verifikasi admin.</div>}
            {invoice.status === "unpaid" || invoice.status === "rejected" ? <form onSubmit={submitProof} className="mt-6 space-y-4 border-t border-slate-100 pt-5"><label className="block text-sm font-semibold text-slate-700">Bukti transfer simulasi<input type="file" accept="image/*,.pdf" onChange={(event) => setProof(event.target.files?.[0] || null)} className="mt-2 block w-full rounded-lg border border-slate-200 p-2 text-xs" /></label><label className="block text-sm font-semibold text-slate-700">Catatan transfer<textarea aria-label="Catatan transfer" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Contoh: Transfer testing dari rekening demo" className="mt-2 min-h-24 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" /></label><button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-60"><Upload size={16} />{submitting ? "Mengirim..." : "Kirim bukti transfer"}</button></form> : null}
          </section>
          <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white"><p className="text-xs font-semibold text-slate-400">REKENING TESTING</p><p className="mt-4 font-display text-lg font-bold">BCA 1234567890</p><p className="mt-1 text-sm text-slate-400">ARS Testing</p><p className="mt-6 border-t border-slate-800 pt-4 text-xs leading-5 text-slate-400">Ini hanya simulasi. Jangan transfer dana sungguhan.</p></aside>
        </div>}
      </div>
    </Layout>
  );
}
