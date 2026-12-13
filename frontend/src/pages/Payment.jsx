import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Banknote, CheckCircle2, Upload, XCircle } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, Field } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";
import { openPaymentProof } from "../lib/paymentProof.js";

export default function Payment() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showAlert, showConfirm } = useFeedbackModal();
  const [invoice, setInvoice] = useState(null);
  const [note, setNote] = useState("");
  const [proof, setProof] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState(null);

  const loadInvoice = useCallback(async () => {
    if (!user) return;
    try {
      const response = await api.get(`/invoices/${invoiceId}`);
      setInvoice(response.data.invoice);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [invoiceId, user]);

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  const submitProof = async (event) => {
    event.preventDefault();
    if (!proof) {
      setError('Pilih file bukti transfer terlebih dahulu');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('proof', proof);
      formData.append('payment_note', note);
      const response = await api.post(`/invoices/${invoiceId}/proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setInvoice(response.data.invoice);
      setProof(null);
      showAlert('Bukti transfer berhasil dikirim', { type: 'success', title: 'Berhasil' });
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const viewProof = async () => {
    try {
      await openPaymentProof(invoiceId);
    } catch (err) {
      showAlert(err.response?.data?.error || err.message, { type: 'error' });
    }
  };

  const cancelOrder = async () => {
    const confirmed = await showConfirm(
      `Batalkan order ${invoice.order_number || invoice.invoice_number}? Tindakan ini tidak dapat dibatalkan.`,
      { type: "warning", title: "Batalkan order", confirmLabel: "Batalkan" },
    );
    if (!confirmed) return;
    setCancelling(true);
    setError(null);
    try {
      const response = await api.post(`/invoices/${invoiceId}/cancel`);
      setInvoice(response.data.invoice);
      showAlert('Order berhasil dibatalkan', { type: 'success', title: 'Order dibatalkan' });
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Layout><div className="mx-auto max-w-3xl px-4 py-10 text-center text-sm text-slate-500">Memuat invoice...</div></Layout>;

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate("/invoice")}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-600"
        >
          <ArrowLeft size={15} />
          Kembali ke invoice
        </button>
        <PageHeading
          eyebrow="Pembayaran · transfer bank"
          title="Pembayaran manual"
          description="Transfer ke rekening tujuan, lalu unggah bukti transfer. Pembayaran baru dianggap selesai setelah diverifikasi admin."
          icon={Banknote}
        />
        {error && (
          <div className="mb-5 rounded-[2px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}
        {invoice && (
          <div className="grid gap-5 md:grid-cols-[1fr_320px]">
            <section className="rounded-[2px] border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <p className="font-mono text-xs text-slate-500">{invoice.invoice_number}</p>
                  <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-950">
                    {invoice.item_name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">Order {invoice.order_number}</p>
                </div>
                <Pill color={invoice.status === "paid" ? "green" : invoice.status === "pending_verification" ? "amber" : invoice.status === "rejected" ? "red" : invoice.status === "cancelled" ? "slate" : "blue"}>
                  {invoice.status === "pending_verification" ? "MENUNGGU VERIFIKASI" : invoice.status === "cancelled" ? "DIBATALKAN" : invoice.status.toUpperCase()}
                </Pill>
              </div>

              <div className="spec-cell mt-5 pt-4">
                <p className="text-xs text-slate-500">Total tagihan</p>
                <p className="mt-1 font-mono text-3xl font-bold text-slate-950">
                  Rp {Number(invoice.amount).toLocaleString("id-ID")}
                </p>
              </div>

              {invoice.status === "pending_verification" && (
                <div className="mt-6 space-y-3 rounded-[2px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <div className="flex gap-3">
                    <CheckCircle2 className="shrink-0" size={18} />
                    <p>Bukti transfer sudah dikirim dan menunggu verifikasi admin.</p>
                  </div>
                  {invoice.payment_proof_filename && (
                    <button
                      type="button"
                      onClick={viewProof}
                      className="ml-7 inline-flex items-center gap-2 rounded-[4px] border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100"
                    >
                      Lihat bukti transfer
                    </button>
                  )}
                </div>
              )}

              {invoice.status === "unpaid" || invoice.status === "rejected" ? (
                <form onSubmit={submitProof} className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                  <Field label="Bukti transfer">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(event) => setProof(event.target.files?.[0] || null)}
                      className="mt-2 block w-full rounded-[2px] border border-slate-200 p-2 text-xs"
                    />
                  </Field>
                  <p className="text-xs text-slate-500">
                    Unggah foto atau PDF bukti transfer. Maksimal 5 MB.
                  </p>
                  <Field label="Catatan transfer">
                    <textarea
                      aria-label="Catatan transfer"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Contoh: Transfer dari rekening BCA a.n. Budi"
                      className="mt-2 min-h-24 w-full rounded-[2px] border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </Field>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-industrial inline-flex items-center gap-2 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Upload size={16} />
                    {submitting ? "Mengirim..." : "Kirim bukti transfer"}
                  </button>
                </form>
              ) : null}

              {['unpaid', 'rejected'].includes(invoice.status) && (
                <button
                  type="button"
                  onClick={cancelOrder}
                  disabled={cancelling}
                  className="mt-4 inline-flex items-center gap-2 rounded-[4px] border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
                >
                  <XCircle size={16} />
                  {cancelling ? "Membatalkan..." : "Batalkan order"}
                </button>
              )}

              {invoice.status === "cancelled" && (
                <p className="mt-6 rounded-[2px] border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Order ini telah dibatalkan.
                </p>
              )}
            </section>

            <aside className="panel-amber-edge h-fit rounded-[2px] bg-slate-950 p-6 text-white">
              <p className="flex items-center gap-2 font-mono text-xs text-slate-400">
                <span className="mark-amber h-1.5 w-1.5 rotate-45" aria-hidden="true" />
                Rekening tujuan
              </p>
              <p className="text-amber-mark mt-4 font-mono text-lg font-bold">BCA 1234567890</p>
              <p className="mt-1 text-sm text-slate-400">a.n. ARS</p>
              <p className="mt-6 border-t border-slate-800 pt-4 text-xs leading-5 text-slate-400">
                Transfer sesuai total tagihan, lalu unggah bukti transfer pada formulir di samping.
              </p>
            </aside>
          </div>
        )}
      </div>
    </Layout>
  );
}
