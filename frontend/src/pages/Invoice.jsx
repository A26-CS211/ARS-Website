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
          eyebrow="Keuangan · tagihan"
          title="Invoice & tagihan"
          description="Kelola pembayaran dan invoice order Anda."
          icon={FileText}
        />

        {error && (
          <div className="mb-6 rounded-[2px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Belum dibayar"
            value={unpaidCount}
            detail={`Rp ${totalUnpaid.toLocaleString('id-ID')}`}
          />
          <StatCard
            label="Lunas"
            value={invoices.filter(inv => inv.status === 'paid').length}
            detail="Bulan ini"
          />
          <StatCard
            label="Total invoice"
            value={invoices.length}
            detail="Semua waktu"
          />
        </div>

        <div className="ticket-edge overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-950">Daftar invoice</h2>
            <p className="mt-1 text-xs text-slate-500">Riwayat tagihan dan pembayaran</p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500 sm:p-12">
              Memuat invoice...
            </div>
          ) : invoices.length === 0 ? (
            <div className="p-10 text-center sm:p-12">
              <FileText size={40} className="mx-auto text-slate-300" />
              <p className="mt-4 text-sm text-slate-500">Belum ada invoice</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[10px] text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Invoice</th>
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Jumlah</th>
                    <th className="px-5 py-3 font-medium">Jatuh tempo</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="transition-colors hover:bg-slate-50/60">
                      <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                        {invoice.invoice_number}
                      </td>
                      <td className="px-5 py-4 font-mono text-slate-600">
                        {invoice.order_number || '-'}
                      </td>
                      <td className="spec-cell px-5 py-4 font-mono font-bold text-slate-950">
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
                            className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline"
                          >
                            Bayar / kirim bukti
                          </button>
                        )}
                        {['unpaid', 'rejected'].includes(invoice.status) && (
                          <button
                            onClick={() => cancelInvoice(invoice)}
                            disabled={cancellingId === invoice.id}
                            className="ml-3 font-semibold text-red-600 transition-colors hover:underline disabled:opacity-60"
                          >
                            {cancellingId === invoice.id ? 'Membatalkan...' : 'Batalkan order'}
                          </button>
                        )}
                        {invoice.status === 'paid' && (
                          <span className="font-mono text-xs text-emerald-600">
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
