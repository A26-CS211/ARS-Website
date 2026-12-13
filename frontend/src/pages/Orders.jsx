import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Activity, Check, FileText, Package } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, SummaryRow, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import api from "../lib/api.js";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const response = await api.get('/orders');

      setOrders(response.data.orders || []);
      if (response.data.orders.length > 0) {
        setSelectedOrder(response.data.orders[0]);
      }
    } catch (err) {
      console.error('Fetch orders error:', err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'amber',
      processing: 'blue',
      production: 'blue',
      qc: 'blue',
      completed: 'green',
      cancelled: 'slate',
    };
    return colors[status] || 'slate';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Menunggu',
      processing: 'Diproses',
      production: 'Dalam produksi',
      qc: 'Quality check',
      completed: 'Selesai',
      cancelled: 'Dibatalkan',
    };
    return labels[status] || status;
  };

  const getProgressSteps = (status) => {
    const steps = [
      { key: 'pending', label: 'Order diterima' },
      { key: 'processing', label: 'Review teknis' },
      { key: 'production', label: 'Produksi' },
      { key: 'qc', label: 'QC & serah terima' },
    ];

    const statusOrder = ['pending', 'processing', 'production', 'qc', 'completed'];
    const currentIndex = statusOrder.indexOf(status);

    return steps.map((step, i) => ({
      ...step,
      completed: i <= currentIndex,
    }));
  };

  const activeOrders = orders.filter(o =>
    ['pending', 'processing', 'production', 'qc'].includes(o.status)
  ).length;

  const totalSpent = orders.reduce((sum, o) =>
    sum + parseFloat(o.estimated_cost || 0), 0
  );

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="Client workspace · Order tracking"
          title="Riwayat & progres order"
          description="Pantau milestone pekerjaan dan status produksi di satu tempat."
          icon={Package}
        />

        {error && (
          <div className="mb-6 rounded-[2px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Order aktif"
            value={activeOrders}
            detail={`${activeOrders} sedang diproses`}
          />
          <StatCard
            label="Total transaksi"
            value={`Rp ${(totalSpent / 1000).toFixed(0)}k`}
            detail="Tercatat di workspace"
          />
          <StatCard
            label="Total order"
            value={orders.length}
            detail="Semua waktu"
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500">
            Memuat orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-[2px] border border-slate-200 bg-white p-10 text-center shadow-card sm:p-12">
            <Package size={48} className="mx-auto text-slate-300" />
            <p className="mt-4 text-sm text-slate-500">
              Belum ada order. Mulai dengan upload file di Slicing page.
            </p>
            <Link
              to="/slicing"
              className="btn-industrial mt-4 inline-block rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
            >
              Buat order baru
            </Link>
          </div>
        ) : (
          <>
            {/* Order List */}
            <div className="mb-6 overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
              <div className="border-b border-slate-200 p-5">
                <span className="font-mono text-xs text-slate-500">Order saya</span>
                <h2 className="mt-2 font-display font-bold tracking-tight text-slate-950">Daftar order</h2>
                <p className="mt-1 text-xs text-slate-500">Klik untuk lihat detail</p>
              </div>
              <div className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className={`cursor-pointer p-4 transition hover:bg-slate-50 ${selectedOrder?.id === order.id ? 'border-l-2 border-blue-600 bg-blue-50/60' : 'border-l-2 border-transparent'}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-slate-950">
                          {order.order_number}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{order.item_name}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-slate-500">
                          {new Date(order.created_at).toLocaleDateString('id-ID')}
                        </span>
                        <Pill color={getStatusColor(order.status)}>
                          {getStatusLabel(order.status)}
                        </Pill>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Order Detail */}
            {selectedOrder && (
              <div className="overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-mono text-lg font-bold tracking-tight text-slate-950">
                      {selectedOrder.order_number}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {selectedOrder.item_name} · {selectedOrder.material || 'Material belum ditentukan'}
                    </p>
                  </div>
                  <Pill color={getStatusColor(selectedOrder.status)}>
                    {getStatusLabel(selectedOrder.status)}
                  </Pill>
                </div>

                <div className="grid gap-7 p-5 lg:grid-cols-[1fr_280px] lg:p-7">
                  <div>
                    {/* Progress Steps */}
                    <div className="flex items-center justify-between gap-2">
                      {getProgressSteps(selectedOrder.status).map((step, i) => (
                        <div className="flex flex-1 flex-col items-center text-center" key={step.key}>
                          <div
                            className={`grid h-8 w-8 place-items-center rounded-full ${step.completed ? 'bg-blue-600 text-white' : 'border-2 border-slate-200 bg-white text-slate-400'}`}
                          >
                            {step.completed ? (
                              <Check size={15} />
                            ) : (
                              <span className="font-mono text-[10px]">{i + 1}</span>
                            )}
                          </div>
                          <span className="mt-2 hidden max-w-24 text-[10px] font-semibold text-slate-500 sm:block">
                            {step.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Timeline */}
                    <div className="mt-6 space-y-4">
                      <div className="flex gap-3">
                        <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                          <Check size={13} />
                        </span>
                        <div className="flex-1 border-b border-slate-100 pb-4">
                          <div className="flex flex-wrap justify-between gap-1">
                            <b className="text-xs text-slate-800">Order dibuat</b>
                            <span className="font-mono text-[9px] text-slate-400">
                              {new Date(selectedOrder.created_at).toLocaleString('id-ID')}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            Order berhasil dibuat dan menunggu review teknis
                          </p>
                        </div>
                      </div>

                      {selectedOrder.status !== 'pending' && (
                        <div className="flex gap-3">
                          <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-600">
                            <Activity size={13} />
                          </span>
                          <div className="flex-1 border-b border-slate-100 pb-4">
                            <div className="flex flex-wrap justify-between gap-1">
                              <b className="text-xs text-slate-800">Status: {getStatusLabel(selectedOrder.status)}</b>
                              <span className="font-mono text-[9px] text-slate-400">
                                {new Date(selectedOrder.updated_at).toLocaleString('id-ID')}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              Order sedang dalam tahap {getStatusLabel(selectedOrder.status).toLowerCase()}
                            </p>
                          </div>
                        </div>
                      )}

                      {selectedOrder.notes && (
                        <div className="flex gap-3">
                          <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400">
                            <FileText size={13} />
                          </span>
                          <div className="flex-1 pb-4">
                            <b className="text-xs text-slate-800">Catatan</b>
                            <p className="mt-1 text-xs text-slate-500">{selectedOrder.notes}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="spec-cell rounded-[2px] border border-slate-200 bg-slate-50 p-4">
                    <p className="flex items-center gap-2 font-mono text-xs text-slate-500">
                      <span className="mark-amber h-1.5 w-1.5 rotate-45" aria-hidden="true" />
                      Ringkasan order
                    </p>
                    <div className="mt-4 space-y-3 text-xs">
                      <SummaryRow label="Item" value={selectedOrder.item_name} />
                      {selectedOrder.material && (
                        <SummaryRow label="Material" value={selectedOrder.material} />
                      )}
                      {selectedOrder.preset && (
                        <SummaryRow label="Preset" value={selectedOrder.preset} />
                      )}
                      {selectedOrder.infill && (
                        <SummaryRow label="Infill" value={`${selectedOrder.infill}% ${selectedOrder.pattern || ''}`} />
                      )}
                      {selectedOrder.estimated_cost && (
                        <SummaryRow
                          label="Estimasi biaya"
                          value={`Rp ${parseFloat(selectedOrder.estimated_cost).toLocaleString('id-ID')}`}
                        />
                      )}
                      {selectedOrder.estimated_time && (
                        <SummaryRow
                          label="Estimasi waktu"
                          value={`${selectedOrder.estimated_time} menit`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/ticket"
                className="rounded-[4px] border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                Lihat tiket
              </Link>
              <Link
                to="/invoice"
                className="inline-flex items-center gap-2 rounded-[4px] border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                Buka invoice <FileText size={14} />
              </Link>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}