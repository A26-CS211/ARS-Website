import { useState, useEffect, useCallback } from "react";
import { FileText } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import { useNavigate } from "react-router-dom";
import api from "../lib/api.js";

export default function Invoice() {
  const { user } = useAuth();
  const { showConfirm } = useFeedbackModal();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchInvoices = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const response = await api.get('/invoices');
      setInvoices(response.data.invoices || []);
    } catch (err) {
      console.error('Fetch invoices error:', err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const cancelInvoice = async (invoice) => {
    const confirmed = await showConfirm(
      `Batalkan order ${invoice.order_number || invoice.invoice_number}? Tindakan ini tidak dapat dibatalkan.`,
      { type: "warning", title: "Batalkan order", confirmLabel: "Batalkan" },
    );
    if (!confirmed) return;
    setCancellingId(invoice.id);
    setError(null);
    try {
      await api.post(`/invoices/${invoice.id}/cancel`);
      await fetchInvoices();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const unpaidCount = invoices.filter(inv => inv.status === 'unpaid').length;
  const totalUnpaid = invoices
    .filter(inv => inv.status === 'unpaid')
    .reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="FINANCE · INVOICE MANAGEMENT"
          title="Invoice & Tagihan"
          description="Kelola pembayaran dan invoice order Anda."
          icon={FileText}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="BELUM DIBAYAR"
            value={unpaidCount}
            detail={`Rp ${totalUnpaid.toLocaleString('id-ID')}`}
          />
          <StatCard
            label="LUNAS"
            value={invoices.filter(inv => inv.status === 'paid').length}
            detail="Bulan ini"
          />
          <StatCard
            label="TOTAL INVOICE"
            value={invoices.length}
            detail="Semua waktu"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-display font-bold text-slate-900">Daftar Invoice</h2>
            <p className="mt-1 text-xs text-slate-500">Riwayat tagihan dan pembayaran</p>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Memuat invoice...
            </div>
          ) : invoices.length === 0 ? (
            <div className="p-8 text-center">
              <FileText size={48} className="mx-auto text-slate-300" />
              <p className="mt-4 text-sm text-slate-500">Belum ada invoice</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">INVOICE</th>
                    <th className="px-5 py-3">ORDER</th>
                    <th className="px-5 py-3">JUMLAH</th>
                    <th className="px-5 py-3">JATUH TEMPO</th>
                    <th className="px-5 py-3">STATUS</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                        {invoice.invoice_number}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {invoice.order_number || '-'}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        Rp {parseFloat(invoice.amount).toLocaleString('id-ID')}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {invoice.due_date
                          ? new Date(invoice.due_date).toLocaleDateString('id-ID')
                          : '-'
                        }
                      </td>
                      <td className="px-5 py-4">
                        <Pill color={invoice.status === 'paid' ? 'green' : invoice.status === 'pending_verification' ? 'amber' : invoice.status === 'rejected' ? 'red' : invoice.status === 'cancelled' ? 'slate' : 'blue'}>
                           {invoice.status === 'paid' ? 'LUNAS' : invoice.status === 'pending_verification' ? 'MENUNGGU VERIFIKASI' : invoice.status === 'rejected' ? 'DITOLAK' : invoice.status === 'cancelled' ? 'DIBATALKAN' : 'BELUM DIBAYAR'}
                        </Pill>
                      </td>
                      <td className="px-5 py-4">
                        {invoice.status === 'unpaid' && (
                          <button
                             onClick={() => navigate(`/payment/${invoice.id}`)}
                            className="text-blue-600 hover:underline"
                          >
                            Bayar / kirim bukti →
                          </button>
                        )}
                        {['unpaid', 'rejected'].includes(invoice.status) && (
                          <button
                            onClick={() => cancelInvoice(invoice)}
                            disabled={cancellingId === invoice.id}
                            className="ml-3 text-red-600 hover:underline disabled:opacity-60"
                          >
                            {cancellingId === invoice.id ? 'Membatalkan...' : 'Batalkan order'}
                          </button>
                        )}
                        {invoice.status === 'paid' && (
                          <span className="text-green-600 text-xs">
                            ✓ {invoice.paid_at
                              ? new Date(invoice.paid_at).toLocaleDateString('id-ID')
                              : 'Paid'
                            }
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
