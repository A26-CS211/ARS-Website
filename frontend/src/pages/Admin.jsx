import { useState, useEffect, useCallback } from "react";
import { Activity, Clock3, Download, FileText, Package, RefreshCw, Search, Shield, Trash2 } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";

export default function Admin() {
  const { user, getIdToken } = useAuth();
  const { showAlert, showConfirm } = useFeedbackModal();
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [pendingInvoices, setPendingInvoices] = useState([]);
  const [sliceJobs, setSliceJobs] = useState([]);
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
      const token = await getIdToken();

      // Fetch all orders (admin)
      const ordersRes = await fetch('http://localhost:5000/api/orders/admin/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // Fetch all tickets (admin)
      const ticketsRes = await fetch('http://localhost:5000/api/tickets/admin/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const invoicesRes = await fetch('http://localhost:5000/api/invoices/admin/pending', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const slicesRes = await fetch('http://localhost:5000/api/slices/admin', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const ordersData = await ordersRes.json();
      const ticketsData = await ticketsRes.json();
      const invoicesData = await invoicesRes.json();
      const slicesData = await slicesRes.json();

      if (ordersRes.ok) setOrders(ordersData.orders || []);
      if (ticketsRes.ok) setTickets(ticketsData.tickets || []);
      if (invoicesRes.ok) setPendingInvoices(invoicesData.invoices || []);
      if (slicesRes.ok) setSliceJobs(slicesData.jobs || []);
    } catch (err) {
      console.error('Fetch admin data error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getIdToken, user]);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAdminData();
  }, [fetchAdminData]);

  const handleVerifyInvoice = async (invoiceId, decision) => {
    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/api/invoices/${invoiceId}/verify`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, payment_note: verificationNote[invoiceId] || '' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.details ? `${data.error}: ${data.details}` : (data.error || 'Gagal memverifikasi pembayaran'));
      fetchAdminData();
    } catch (err) {
      showAlert(err.message, { type: "error" });
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    if (!user) return;

    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchAdminData();
      } else {
        const data = await response.json();
        showAlert(data.error || 'Failed to update status', { type: "error" });
      }
    } catch (err) {
      console.error('Update order status error:', err);
      showAlert(err.message, { type: "error" });
    }
  };

  const handleUpdateTicketStatus = async (ticketId, newStatus) => {
    if (!user) return;

    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/api/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchAdminData();
      } else {
        const data = await response.json();
        showAlert(data.error || 'Failed to update status', { type: "error" });
      }
    } catch (err) {
      console.error('Update ticket status error:', err);
      showAlert(err.message, { type: "error" });
    }
  };

  const handleDownloadSlice = async (job) => {
    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/api/slices/admin/${job.id}/file`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Gagal mengunduh file slicing');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = job.output_filename || `slice-${job.id}.gcode.3mf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      showAlert(err.message, { type: 'error' });
    }
  };

  const handleDeleteSlice = async (job) => {
    const confirmed = await showConfirm(
      `Hapus file slicing ${job.output_filename || job.id}? File input dan output akan dihapus permanen.`,
      { title: 'Hapus file slicing?', confirmLabel: 'Hapus permanen' },
    );
    if (!confirmed) return;

    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/api/slices/admin/${job.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Gagal menghapus file slicing');
      setSliceJobs((currentJobs) => currentJobs.filter((currentJob) => currentJob.id !== job.id));
      showAlert('File slicing berhasil dihapus.', { type: 'success', title: 'Berhasil dihapus' });
    } catch (err) {
      showAlert(err.message, { type: 'error' });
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
      qc: 'purple',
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
            eyebrow="ADMIN PANEL · OPERATIONS"
            title="Admin Dashboard"
            description="Pantau antrean order, progres produksi, dan tiket operasional."
            icon={Shield}
          />
          <button
            type="button"
            onClick={fetchAdminData}
            disabled={loading}
            className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-wait disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Muat ulang
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="ACTIVE ORDERS" value={activeOrders} detail="Sedang diproses" />
          <StatCard label="OPEN TICKETS" value={openTickets} detail="Butuh perhatian" />
          <StatCard label="TOTAL ORDERS" value={orders.length} detail="Semua waktu" />
          <StatCard
            label="REVENUE"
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
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-labelledby="order-queue-title">
              <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 id="order-queue-title" className="font-display font-bold text-slate-900">Antrean pesanan</h2>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">{filteredOrders.length}</span>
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
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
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
                    className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${orderFilter === value ? "bg-blue-600 text-white" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {orders.length === 0 ? (
                <div className="p-8 text-center">
                  <Package size={48} className="mx-auto text-slate-300" />
                  <p className="mt-4 text-sm text-slate-500">Belum ada orders</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <Search size={28} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-slate-700">Tidak ada order yang cocok</p>
                  <p className="mt-1 text-xs text-slate-500">Ubah filter atau kata pencarian.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                      <tr>
                        <th className="px-5 py-3">ORDER</th>
                        <th className="px-5 py-3">CUSTOMER</th>
                        <th className="px-5 py-3">ITEM</th>
                        <th className="px-5 py-3">STATUS</th>
                        <th className="px-5 py-3">ESTIMASI</th>
                        <th className="px-5 py-3">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className={`cursor-pointer transition-colors hover:bg-blue-50/50 ${selectedOrderId === order.id ? "bg-blue-50/70" : ""}`}
                          onClick={() => setSelectedOrderId(order.id)}
                        >
                          <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                            <button type="button" onClick={() => setSelectedOrderId(order.id)} className="rounded text-left text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">{order.order_number}</button>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {order.email || order.full_name || '-'}
                          </td>
                          <td className="px-5 py-4 text-slate-600">{order.item_name}</td>
                          <td className="px-5 py-4">
                            <Pill color={getStatusColor(order.status)}>
                              {order.status.toUpperCase()}
                            </Pill>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {order.estimated_cost
                              ? `Rp ${parseFloat(order.estimated_cost).toLocaleString('id-ID')}`
                              : '-'}
                          </td>
                          <td className="px-5 py-4">
                            <select
                              aria-label={`Status order ${order.order_number}`}
                              onClick={event => event.stopPropagation()}
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                              className="rounded border border-slate-200 px-2 py-1 text-xs"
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

            <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:sticky xl:top-24" aria-label="Detail order terpilih">
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center gap-2 text-blue-600"><Activity size={15} /><span className="text-xs font-semibold">Rincian antrean</span></div>
                <h2 className="mt-2 font-display text-lg font-bold text-slate-900">Detail order</h2>
              </div>
              {selectedOrder ? (
                <div className="space-y-4 p-5">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400">NOMOR ORDER</p>
                    <p className="mt-1 font-mono text-sm font-bold text-blue-700">{selectedOrder.order_number}</p>
                  </div>
                  <div className="space-y-3 border-t border-slate-100 pt-4 text-xs">
                    <div><p className="text-slate-400">Customer</p><p className="mt-0.5 break-all font-semibold text-slate-800">{selectedOrder.full_name || selectedOrder.email || "-"}</p></div>
                    {selectedOrder.email && selectedOrder.full_name && <p className="break-all text-slate-500">{selectedOrder.email}</p>}
                    <div><p className="text-slate-400">Item</p><p className="mt-0.5 font-semibold text-slate-800">{selectedOrder.item_name || "-"}</p></div>
                    <div><p className="text-slate-400">Material</p><p className="mt-0.5 font-semibold text-slate-800">{selectedOrder.material || "Belum ditentukan"}</p></div>
                    <div><p className="text-slate-400">Estimasi biaya</p><p className="mt-0.5 font-semibold text-slate-800">{selectedOrder.estimated_cost ? `Rp ${parseFloat(selectedOrder.estimated_cost).toLocaleString("id-ID")}` : "Belum tersedia"}</p></div>
                    <div className="flex items-center gap-2 pt-1 text-slate-500"><Clock3 size={14} />{selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleDateString("id-ID") : "Tanggal tidak tersedia"}</div>
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <p className="mb-2 text-[10px] font-semibold text-slate-400">STATUS SAAT INI</p>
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

            {/* Tickets Management */}
            <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-slate-900">Slicing Jobs</h2>
                    <p className="mt-1 text-xs text-slate-500">File hasil slicing seluruh user yang tersimpan di PostgreSQL.</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">{sliceJobs.length} job</span>
                </div>
              </div>
              {sliceJobs.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">Belum ada file slicing.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-left text-xs">
                    <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                      <tr><th className="px-5 py-3">USER</th><th className="px-5 py-3">FILE</th><th className="px-5 py-3">KONFIGURASI</th><th className="px-5 py-3">HASIL</th><th className="px-5 py-3">ACTION</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sliceJobs.map((job) => (
                        <tr key={job.id}>
                          <td className="px-5 py-4 text-slate-600"><span className="font-semibold text-slate-800">{job.full_name || job.email || `User #${job.user_id}`}</span>{job.email && <span className="mt-1 block text-slate-400">{job.email}</span>}</td>
                          <td className="px-5 py-4"><span className="font-semibold text-slate-800">{job.original_filename}</span><span className="mt-1 block text-slate-400">{job.output_filename}</span></td>
                          <td className="px-5 py-4 text-slate-600">{[job.material, job.preset, job.infill && `Infill ${job.infill}%`, job.pattern].filter(Boolean).join(' · ') || '-'}</td>
                          <td className="px-5 py-4 text-slate-600"><span className="block">{job.estimated_time_minutes ? `${job.estimated_time_minutes} menit` : '-'}</span><span className="mt-1 block">{job.filament_used ? `${job.filament_used} cm³` : '-'} · {job.layer_count || '-'} layer</span><span className="mt-1 block text-slate-400">{job.created_at ? new Date(job.created_at).toLocaleString('id-ID') : '-'}</span></td>
                          <td className="px-5 py-4"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => handleDownloadSlice(job)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><Download size={14} />Download</button><button type="button" onClick={() => handleDeleteSlice(job)} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"><Trash2 size={14} />Hapus</button></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Tickets Management */}
            <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center justify-between gap-3"><div><h2 className="font-display font-bold text-slate-900">Verifikasi pembayaran</h2><p className="mt-1 text-xs text-slate-500">Periksa bukti transfer simulasi sebelum order diproses.</p></div><span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">{pendingInvoices.length} menunggu</span></div>
              </div>
              {pendingInvoices.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">Tidak ada pembayaran yang menunggu verifikasi.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400"><tr><th className="px-5 py-3">INVOICE</th><th className="px-5 py-3">CUSTOMER</th><th className="px-5 py-3">JUMLAH</th><th className="px-5 py-3">CATATAN</th><th className="px-5 py-3">ACTION</th></tr></thead><tbody className="divide-y divide-slate-100">{pendingInvoices.map((invoice) => <tr key={invoice.id}><td className="px-5 py-4 font-mono font-semibold text-blue-700">{invoice.invoice_number}<span className="mt-1 block text-slate-400">{invoice.order_number}</span></td><td className="px-5 py-4 text-slate-600">{invoice.full_name || invoice.email}</td><td className="px-5 py-4 font-semibold text-slate-900">Rp {Number(invoice.amount).toLocaleString('id-ID')}</td><td className="px-5 py-4"><p className="max-w-xs text-slate-600">{invoice.payment_note || 'Tidak ada catatan'}</p><input aria-label={`Catatan verifikasi ${invoice.invoice_number}`} value={verificationNote[invoice.id] || ''} onChange={(event) => setVerificationNote({ ...verificationNote, [invoice.id]: event.target.value })} placeholder="Catatan admin (opsional)" className="mt-2 w-full rounded border border-slate-200 px-2 py-1.5 text-xs" /></td><td className="px-5 py-4"><div className="flex gap-2"><button type="button" onClick={() => handleVerifyInvoice(invoice.id, 'approve')} className="rounded bg-green-600 px-3 py-1.5 font-semibold text-white hover:bg-green-500">Terima</button><button type="button" onClick={() => handleVerifyInvoice(invoice.id, 'reject')} className="rounded bg-red-50 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100">Tolak</button></div></td></tr>)}</tbody></table></div>}
            </section>

            {/* Tickets Management */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-display font-bold text-slate-900">Ticket Management</h2>
                <p className="mt-1 text-xs text-slate-500">Kelola status semua tickets</p>
              </div>

              {tickets.length === 0 ? (
                <div className="p-8 text-center">
                  <FileText size={48} className="mx-auto text-slate-300" />
                  <p className="mt-4 text-sm text-slate-500">Belum ada tickets</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] text-left text-xs">
                    <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                      <tr>
                        <th className="px-5 py-3">TICKET</th>
                        <th className="px-5 py-3">CUSTOMER</th>
                        <th className="px-5 py-3">SUBJECT</th>
                        <th className="px-5 py-3">PRIORITY</th>
                        <th className="px-5 py-3">STATUS</th>
                        <th className="px-5 py-3">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tickets.map((ticket) => (
                        <tr key={ticket.id}>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                            {ticket.ticket_number}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {ticket.email || ticket.full_name || '-'}
                          </td>
                          <td className="px-5 py-4 text-slate-600">{ticket.subject}</td>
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
                              className="rounded border border-slate-200 px-2 py-1 text-xs"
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
