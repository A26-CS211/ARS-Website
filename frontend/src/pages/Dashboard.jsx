import { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { Package, FileText, TrendingUp } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();

  // Redirect admin/superadmin to Admin page
  if (user && ['admin', 'superadmin'].includes(user.role)) {
    return <Navigate to="/admin" replace />;
  }

  return <UserDashboard />;
}

// User Dashboard
function UserDashboard() {
  const { user, getIdToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;

    try {
      const token = await getIdToken();

      // Fetch orders
      const ordersRes = await fetch('http://localhost:5000/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const ordersData = await ordersRes.json();

      // Fetch invoices
      const invoicesRes = await fetch('http://localhost:5000/api/invoices', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const invoicesData = await invoicesRes.json();

      setOrders(ordersData.orders || []);
      setInvoices(invoicesData.invoices || []);
    } catch (err) {
      console.error('Fetch dashboard data error:', err);
    } finally {
      setLoading(false);
    }
  }, [getIdToken, user]);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  const activeOrders = orders.filter(o =>
    ['pending', 'processing', 'production'].includes(o.status)
  ).length;

  const completedThisMonth = orders.filter(o => {
    if (o.status !== 'completed') return false;
    const created = new Date(o.created_at);
    const now = new Date();
    return created.getMonth() === now.getMonth() &&
           created.getFullYear() === now.getFullYear();
  }).length;

  const unpaidInvoices = invoices.filter(inv => inv.status === 'unpaid').length;

  const recentOrders = orders.slice(0, 5);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'amber',
      processing: 'blue',
      production: 'blue',
      qc: 'purple',
      completed: 'green',
      cancelled: 'slate',
    };
    return colors[status] || 'slate';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Menunggu',
      processing: 'Diproses',
      production: 'Produksi',
      qc: 'Quality Check',
      completed: 'Selesai',
      cancelled: 'Dibatalkan',
    };
    return labels[status] || status;
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow={`DASHBOARD · ${user?.name || user?.email || "USER"}`}
          title="Selamat Datang"
          description="Pantau progress order dan dokumen Anda dalam satu dashboard."
          icon={Package}
        />

        {loading ? (
          <div className="text-center py-12 text-slate-500">
            Memuat data...
          </div>
        ) : (
          <>
            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="ORDER AKTIF" value={activeOrders} detail="Dalam proses" />
              <StatCard label="SELESAI" value={completedThisMonth} detail="Bulan ini" />
              <StatCard label="INVOICE" value={unpaidInvoices} detail="Belum dibayar" />
              <StatCard label="TOTAL ORDER" value={orders.length} detail="Semua waktu" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div>
                  <h2 className="font-display font-bold text-slate-900">Order Terbaru</h2>
                  <p className="mt-1 text-xs text-slate-500">Riwayat order Anda</p>
                </div>
                {orders.length === 0 && <Pill color="slate">NO DATA</Pill>}
              </div>

              {recentOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <Package size={48} className="mx-auto text-slate-300" />
                  <p className="mt-4 text-sm text-slate-500">
                    Belum ada order. Mulai dengan upload file di Slicing page.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                      <tr>
                        <th className="px-5 py-3">ORDER ID</th>
                        <th className="px-5 py-3">ITEM</th>
                        <th className="px-5 py-3">TANGGAL</th>
                        <th className="px-5 py-3">STATUS</th>
                        <th className="px-5 py-3">ESTIMASI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                            {order.order_number}
                          </td>
                          <td className="px-5 py-4 text-slate-600">{order.item_name}</td>
                          <td className="px-5 py-4 text-slate-500">
                            {new Date(order.created_at).toLocaleDateString("id-ID")}
                          </td>
                          <td className="px-5 py-4">
                            <Pill color={getStatusColor(order.status)}>
                              {getStatusLabel(order.status).toUpperCase()}
                            </Pill>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {order.estimated_cost
                              ? `Rp ${parseFloat(order.estimated_cost).toLocaleString('id-ID')}`
                              : '-'
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-600">
                    <FileText size={20} />
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-900">Invoice & Dokumen</h3>
                    <p className="text-xs text-slate-500">
                      {unpaidInvoices} invoice belum dibayar
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-green-50 text-green-600">
                    <TrendingUp size={20} />
                  </span>
                  <div>
                    <h3 className="font-semibold text-slate-900">Progress</h3>
                    <p className="text-xs text-slate-500">
                      {activeOrders} order sedang dikerjakan
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
