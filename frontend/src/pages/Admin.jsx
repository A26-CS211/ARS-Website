import { useState, useEffect, useCallback } from "react";
import { Clock3, FileText, Package, RefreshCw, Search, Shield, Download, Trash2 } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";
import { openPaymentProof } from "../lib/paymentProof.js";

export default function Admin() {
  const { user } = useAuth();
  const { showAlert, showConfirm } = useFeedbackModal();
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [sliceJobs, setSliceJobs] = useState([]);
  const [pendingInvoices, setPendingInvoices] = useState([]);
  const [verificationNote, setVerificationNote] = useState({});
  const [orderFilter, setOrderFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAdminData = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch all orders (admin)
      const ordersRes = await api.get('/orders/admin/all');

      // Fetch all tickets (admin)
      const ticketsRes = await api.get('/tickets/admin/all');
      const invoicesRes = await api.get('/invoices/admin/pending');
      const slicesRes = await api.get('/slices/admin');

      if (ordersRes.data?.orders) setOrders(ordersRes.data.orders);
      if (ticketsRes.data?.tickets) setTickets(ticketsRes.data.tickets);
      if (invoicesRes.data?.invoices) setPendingInvoices(invoicesRes.data.invoices);
      if (slicesRes.data?.jobs) setSliceJobs(slicesRes.data.jobs);
    } catch (err) {
      console.error('Fetch admin data error:', err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAdminData();
  }, [fetchAdminData]);

  const handleVerifyInvoice = async (invoiceId, decision) => {
    try {
      await api.put(`/invoices/${invoiceId}/verify`, {
        decision,
        payment_note: verificationNote[invoiceId] || '',
      });
      fetchAdminData();
    } catch (err) {
      showAlert(err.response?.data?.error || err.message, { type: "error" });
    }
  };

  const handleViewProof = async (invoiceId) => {
    try {
      await openPaymentProof(invoiceId, { admin: true });
    } catch (err) {
      showAlert(err.response?.data?.error || err.message, { type: "error" });
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      if (response.status === 200) {
        fetchAdminData();
      } else {
        showAlert('Failed to update status', { type: "error" });
      }
    } catch (err) {
      console.error('Update order status error:', err);
      showAlert(err.response?.data?.error || err.message, { type: "error" });
    }
  };

  const handleUpdateTicketStatus = async (ticketId, newStatus) => {
    try {
      const response = await api.put(`/tickets/${ticketId}/status`, { status: newStatus });
      if (response.status === 200) {
        fetchAdminData();
      } else {
        showAlert('Failed to update status', { type: "error" });
      }
    } catch (err) {
      console.error('Update ticket status error:', err);
      showAlert(err.response?.data?.error || err.message, { type: "error" });
    }
  };

  const handleDownloadSlice = async (job) => {
    try {
      const response = await api.get(`/slices/admin/${job.id}/file`, { responseType: 'blob' });
      const blob = response.data;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = job.output_filename || `slice-${job.job_id}.gcode.3mf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download slice error:', err);
      showAlert('Gagal mengunduh file', { type: "error" });
    }
  };

  const handleDeleteSlice = async (job) => {
    const confirmed = await showConfirm(
      `Hapus file slicing ${job.output_filename || job.id}? File input dan output akan dihapus permanen.`,
      { title: 'Hapus file slicing?', confirmLabel: 'Hapus permanen' },
    );
    if (!confirmed) return;
    try {
      await api.delete(`/slices/admin/${job.id}`);
      setSliceJobs((currentJobs) => currentJobs.filter((currentJob) => currentJob.id !== job.id));
      showAlert('Slicing job dihapus', { type: "success" });
    } catch (err) {
      console.error('Delete slice error:', err);
      showAlert(err.response?.data?.error || err.message, { type: "error" });
    }
  };

  const activeOrders = orders.filter(o =>
    ['pending', 'processing', 'production'].includes(o.status)
  ).length;

  const openTickets = tickets.filter(t => t.status === 'open').length;

  const filteredOrders = orders.filter((order) => {
    const matchesFilter = orderFilter === 'all' || order.status === orderFilter;
    const searchText = `${order.order_number || ''} ${order.email || ''} ${order.full_name || ''} ${order.item_name || ''}`.toLowerCase();
    return matchesFilter && searchText.includes(orderSearch.trim().toLowerCase());
  });
  const selectedOrder = orders.find(order => order.id === selectedOrderId) || null;

  const totalRevenue = orders.reduce((sum, o) =>
    sum + parseFloat(o.estimated_cost || 0), 0
  );

  const getStatusColor = (status) => {
    const colors = {
      pending: 'amber',
      processing: 'blue',
      production: 'blue',
      qc: 'amber',
      completed: 'green',
      cancelled: 'slate',
      open: 'blue',
      in_progress: 'amber',
      resolved: 'green',
      closed: 'slate',
    };
    return colors[status] || 'slate';
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <PageHeading
            eyebrow="Admin panel · operasi"
            title="Admin Dashboard"
            description="Pantau antrean order, progres produksi, dan tiket masuk."
            icon={Shield}
          />
          <button
            type="button"
            onClick={fetchAdminData}
            disabled={loading}
            className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-[4px] border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-wait disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Muat ulang
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-[2px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Order aktif" value={activeOrders} detail="Sedang diproses" />
          <StatCard label="Tiket terbuka" value={openTickets} detail="Butuh perhatian" />
          <StatCard label="Total order" value={orders.length} detail="Semua waktu" />
          <StatCard
            label="Pendapatan"
            value={`Rp ${(totalRevenue / 1000000).toFixed(1)}jt`}
            detail="Estimasi total"
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500">
            Memuat data...
          </div>
        ) : (
          <>
            {/* Orders Management */}
            <div className="mb-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <section className="min-w-0 overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card" aria-labelledby="order-queue-title">
              <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 id="order-queue-title" className="font-display font-bold tracking-tight text-slate-950">Antrean pesanan</h2>
                    <Pill color="blue">{filteredOrders.length}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Pilih order untuk melihat ringkasan dan ubah status proses.</p>
                </div>
                <label className="relative block w-full lg:max-w-xs">
                  <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    aria-label="Cari pesanan"
                    placeholder="Cari order, customer, item..."
                    value={orderSearch}
                    onChange={event => setOrderSearch(event.target.value)}
                    className="w-full rounded-[4px] border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30"
                  />
                </label>
              </div>

              <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-4 py-2" aria-label="Filter status order">
                {[
                  ["all", "Semua"], ["pending", "Menunggu"], ["processing", "Diproses"],
                  ["production", "Produksi"], ["qc", "QC"], ["completed", "Selesai"], ["cancelled", "Dibatalkan"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={orderFilter === value}
                    onClick={() => setOrderFilter(value)}
                    className={`shrink-0 rounded-[4px] px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${orderFilter === value ? "bg-blue-600 text-white" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {orders.length === 0 ? (
                <div className="p-10 text-center sm:p-12">
                  <Package size={48} className="mx-auto text-slate-300" />
                  <p className="mt-4 text-sm text-slate-500">Belum ada orders</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-10 text-center sm:p-12">
                  <Search size={28} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-slate-700">Tidak ada order yang cocok</p>
                  <p className="mt-1 text-xs text-slate-500">Ubah filter atau kata pencarian.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full table-fixed text-left text-sm">
                    <thead className="border-b border-slate-200 font-mono text-[11px] text-slate-500">
                      <tr>
                        <th className="w-[15%] px-3 py-3 font-medium">Order</th>
                        <th className="w-[22%] px-3 py-3 font-medium">Customer</th>
                        <th className="w-[20%] px-3 py-3 font-medium">Item</th>
                        <th className="w-[14%] px-3 py-3 font-medium">Status</th>
                        <th className="w-[15%] px-3 py-3 font-medium">Estimasi</th>
                        <th className="w-[14%] px-3 py-3 font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className={`cursor-pointer transition-colors hover:bg-blue-50/50 ${selectedOrderId === order.id ? "bg-blue-50/70" : ""}`}
                          onClick={() => setSelectedOrderId(order.id)}
                        >
                          <td className="truncate px-3 py-4 font-mono font-semibold text-slate-900">
                            <button type="button" onClick={() => setSelectedOrderId(order.id)} title={order.order_number} className="max-w-full truncate rounded-[2px] text-left text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">{order.order_number}</button>
                          </td>
                          <td className="truncate px-3 py-4 text-slate-700" title={order.email || order.full_name || ''}>
                            {order.email || order.full_name || '-'}
                          </td>
                          <td className="truncate px-3 py-4 text-slate-700" title={order.item_name}>{order.item_name}</td>
                          <td className="px-3 py-4">
                            <Pill color={getStatusColor(order.status)}>
                              {order.status.toUpperCase()}
                            </Pill>
                          </td>
                          <td className="truncate px-3 py-4 font-mono text-xs text-slate-700">
                            {order.estimated_cost
                              ? `Rp ${parseFloat(order.estimated_cost).toLocaleString('id-ID')}`
                              : '-'}
                          </td>
                          <td className="px-3 py-4">
                            <select
                              aria-label={`Status order ${order.order_number}`}
                              onClick={event => event.stopPropagation()}
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                              className="w-full min-w-0 rounded-[4px] border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="production">Production</option>
                              <option value="qc">QC</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <aside className="overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card xl:sticky xl:top-24" aria-label="Detail order terpilih">
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-500">
                  <span className="mark-amber h-1.5 w-1.5 rotate-45" aria-hidden="true" />
                  Rincian antrean
                </div>
                <h2 className="mt-2 font-display text-lg font-bold tracking-tight text-slate-950">Detail order</h2>
              </div>
              {selectedOrder ? (
                <div className="space-y-4 p-5">
                  <div>
                    <p className="font-mono text-[11px] text-slate-500">Nomor order</p>
                    <p className="mt-1 font-mono text-sm font-bold text-blue-700">{selectedOrder.order_number}</p>
                  </div>
                  <div className="space-y-3 border-t border-slate-100 pt-4 text-sm">
                    <div><p className="text-slate-400">Customer</p><p className="mt-0.5 break-all font-semibold text-slate-800">{selectedOrder.full_name || selectedOrder.email || "-"}</p></div>
                    {selectedOrder.email && selectedOrder.full_name && <p className="break-all text-slate-500">{selectedOrder.email}</p>}
                    <div><p className="text-slate-400">Item</p><p className="mt-0.5 font-semibold text-slate-800">{selectedOrder.item_name || "-"}</p></div>
                    <div><p className="text-slate-400">Material</p><p className="mt-0.5 font-semibold text-slate-800">{selectedOrder.material || "Belum ditentukan"}</p></div>
                    <div><p className="text-slate-400">Estimasi biaya</p><p className="mt-0.5 font-mono font-semibold text-slate-800">{selectedOrder.estimated_cost ? `Rp ${parseFloat(selectedOrder.estimated_cost).toLocaleString("id-ID")}` : "Belum tersedia"}</p></div>
                    <div className="flex items-center gap-2 pt-1 text-slate-500"><Clock3 size={14} />{selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleDateString("id-ID") : "Tanggal tidak tersedia"}</div>
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <p className="mb-2 font-mono text-[11px] text-slate-500">Status saat ini</p>
                    <Pill color={getStatusColor(selectedOrder.status)}>{(selectedOrder.status || "unknown").toUpperCase()}</Pill>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center">
                  <Package size={28} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-slate-700">Pilih satu pesanan</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Informasi customer, item, material, dan status akan tampil di sini.</p>
                </div>
              )}
            </aside>
            </div>

            {/* Slicing Jobs Management */}
            <section className="mb-6 overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold tracking-tight text-slate-950">Slicing jobs</h2>
                    <p className="mt-1 text-xs text-slate-500">File hasil slicing seluruh user yang tersimpan di PostgreSQL.</p>
                  </div>
                  <Pill color="blue">{sliceJobs.length} job</Pill>
                </div>
              </div>
              {sliceJobs.length === 0 ? (
                <p className="p-10 text-center text-sm text-slate-500 sm:p-12">Belum ada file slicing.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-left text-sm">
                    <thead className="border-b border-slate-200 font-mono text-[11px] text-slate-500">
                      <tr><th className="px-5 py-3 font-medium">User</th><th className="px-5 py-3 font-medium">File</th><th className="px-5 py-3 font-medium">Konfigurasi</th><th className="px-5 py-3 font-medium">Hasil</th><th className="px-5 py-3 font-medium">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {sliceJobs.map((job) => (
                        <tr key={job.id}>
                          <td className="px-5 py-4 text-slate-700"><span className="font-semibold text-slate-900">{job.full_name || job.email || `User #${job.user_id}`}</span>{job.email && <span className="mt-1 block text-xs text-slate-400">{job.email}</span>}</td>
                          <td className="px-5 py-4"><span className="font-mono font-semibold text-slate-900">{job.original_filename}</span><span className="mt-1 block text-xs text-slate-400">{job.output_filename}</span></td>
                          <td className="px-5 py-4 text-slate-700">{[job.material, job.color, job.preset, job.infill && `Infill ${job.infill}%`, job.pattern].filter(Boolean).join(' · ') || '-'}</td>
                          <td className="px-5 py-4 text-slate-700"><span className="block font-mono">{job.estimated_time_minutes ? `${job.estimated_time_minutes} menit` : '-'}</span><span className="mt-1 block font-mono text-xs">{job.filament_used ? `${job.filament_used} cm³` : '-'} · {job.layer_count || '-'} layer</span>{job.model_count > 1 && <span className="mt-1 block font-mono text-xs">{job.model_count} model · {job.plate_count || 1} plate</span>}<span className="mt-1 block text-xs text-slate-400">{job.created_at ? new Date(job.created_at).toLocaleString('id-ID') : '-'}</span></td>
                          <td className="px-5 py-4"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => handleDownloadSlice(job)} className="inline-flex items-center gap-1.5 rounded-[4px] bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><Download size={14} />Download</button><button type="button" onClick={() => handleDeleteSlice(job)} className="inline-flex items-center gap-1.5 rounded-[4px] border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"><Trash2 size={14} />Hapus</button></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Payment Verification */}
            <section className="mb-6 overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center justify-between gap-3"><div><h2 className="font-display font-bold tracking-tight text-slate-950">Verifikasi pembayaran</h2><p className="mt-1 text-xs text-slate-500">Periksa bukti transfer sebelum order diproses.</p></div><Pill color="amber">{pendingInvoices.length} menunggu</Pill></div>
              </div>
              {pendingInvoices.length === 0 ? <p className="p-10 text-center text-sm text-slate-500 sm:p-12">Tidak ada pembayaran yang menunggu verifikasi.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-slate-200 font-mono text-[11px] text-slate-500"><tr><th className="px-5 py-3 font-medium">Invoice</th><th className="px-5 py-3 font-medium">Customer</th><th className="px-5 py-3 font-medium">Jumlah</th><th className="px-5 py-3 font-medium">Catatan</th><th className="px-5 py-3 font-medium">Bukti</th><th className="px-5 py-3 font-medium">Aksi</th></tr></thead><tbody className="divide-y divide-slate-200">{pendingInvoices.map((invoice) => <tr key={invoice.id}><td className="px-5 py-4 font-mono font-semibold text-slate-900">{invoice.invoice_number}<span className="mt-1 block text-xs font-normal text-slate-400">{invoice.order_number}</span></td><td className="px-5 py-4 text-slate-700">{invoice.full_name || invoice.email}</td><td className="px-5 py-4 font-mono font-bold text-slate-950">Rp {Number(invoice.amount).toLocaleString('id-ID')}</td><td className="px-5 py-4"><p className="max-w-xs text-slate-700">{invoice.payment_note || 'Tidak ada catatan'}</p><input aria-label={`Catatan verifikasi ${invoice.invoice_number}`} value={verificationNote[invoice.id] || ''} onChange={(event) => setVerificationNote({ ...verificationNote, [invoice.id]: event.target.value })} placeholder="Catatan admin (opsional)" className="mt-2 w-full rounded-[4px] border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30" /></td><td className="px-5 py-4">{invoice.payment_proof_filename ? <div><button type="button" onClick={() => handleViewProof(invoice.id)} className="rounded-[4px] border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50">Lihat bukti</button><span className="mt-1 block max-w-[160px] truncate text-xs text-slate-400">{invoice.payment_proof_filename}</span></div> : <span className="text-slate-400">Tidak ada file</span>}</td><td className="px-5 py-4"><div className="flex gap-2"><button type="button" onClick={() => handleVerifyInvoice(invoice.id, 'approve')} className="rounded-[4px] bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700">Terima</button><button type="button" onClick={() => handleVerifyInvoice(invoice.id, 'reject')} className="rounded-[4px] border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50">Tolak</button></div></td></tr>)}</tbody></table></div>}
            </section>

            {/* Tickets Management */}
            <div className="overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-display font-bold tracking-tight text-slate-950">Kelola tiket</h2>
                <p className="mt-1 text-xs text-slate-500">Kelola status semua tiket masuk.</p>
              </div>

              {tickets.length === 0 ? (
                <div className="p-10 text-center sm:p-12">
                  <FileText size={48} className="mx-auto text-slate-300" />
                  <p className="mt-4 text-sm text-slate-500">Belum ada tiket</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="border-b border-slate-200 font-mono text-[11px] text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-medium">Tiket</th>
                        <th className="px-5 py-3 font-medium">Customer</th>
                        <th className="px-5 py-3 font-medium">Subjek</th>
                        <th className="px-5 py-3 font-medium">Prioritas</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {tickets.map((ticket) => (
                        <tr key={ticket.id}>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-900">
                            {ticket.ticket_number}
                          </td>
                          <td className="px-5 py-4 text-slate-700">
                            {ticket.email || ticket.full_name || '-'}
                          </td>
                          <td className="px-5 py-4 text-slate-700">{ticket.subject}</td>
                          <td className="px-5 py-4">
                            <Pill color={ticket.priority === 'urgent' ? 'red' : 'blue'}>
                              {ticket.priority.toUpperCase()}
                            </Pill>
                          </td>
                          <td className="px-5 py-4">
                            <Pill color={getStatusColor(ticket.status)}>
                              {ticket.status.toUpperCase().replace('_', ' ')}
                            </Pill>
                          </td>
                          <td className="px-5 py-4">
                            <select
                              value={ticket.status}
                              onChange={(e) => handleUpdateTicketStatus(ticket.id, e.target.value)}
                              className="w-full min-w-0 rounded-[4px] border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                            >
                              <option value="open">Open</option>
                              <option value="in_progress">In Progress</option>
                              <option value="resolved">Resolved</option>
                              <option value="closed">Closed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}