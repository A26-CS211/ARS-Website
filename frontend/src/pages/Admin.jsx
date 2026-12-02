import { useState, useEffect } from "react";
import { Shield, Users, Package, FileText, TrendingUp } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Admin() {
  const { user, getIdToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, [user]);

  const fetchAdminData = async () => {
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

      const ordersData = await ordersRes.json();
      const ticketsData = await ticketsRes.json();

      if (ordersRes.ok) setOrders(ordersData.orders || []);
      if (ticketsRes.ok) setTickets(ticketsData.tickets || []);
    } catch (err) {
      console.error('Fetch admin data error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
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
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error('Update order status error:', err);
      alert(err.message);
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
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error('Update ticket status error:', err);
      alert(err.message);
    }
  };

  const activeOrders = orders.filter(o =>
    ['pending', 'processing', 'production'].includes(o.status)
  ).length;

  const openTickets = tickets.filter(t => t.status === 'open').length;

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
        <PageHeading
          eyebrow="ADMIN PANEL · OPERATIONS"
          title="Admin Dashboard"
          description="Kelola orders, tickets, dan operasional sistem."
          icon={Shield}
        />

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
            <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-display font-bold text-slate-900">Order Management</h2>
                <p className="mt-1 text-xs text-slate-500">Kelola status semua orders</p>
              </div>

              {orders.length === 0 ? (
                <div className="p-8 text-center">
                  <Package size={48} className="mx-auto text-slate-300" />
                  <p className="mt-4 text-sm text-slate-500">Belum ada orders</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] text-left text-xs">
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
                      {orders.map((order) => (
                        <tr key={order.id}>
                          <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                            {order.order_number}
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
            </div>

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
