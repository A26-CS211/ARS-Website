import { useState, useEffect, useCallback } from "react";
import { MessageSquare, Plus } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard, Field } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Ticket() {
  const { user, getIdToken } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: 'normal',
  });

  const fetchTickets = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const token = await getIdToken();
      const response = await fetch('http://localhost:5000/api/tickets', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch tickets');
      }

      setTickets(data.tickets || []);
    } catch (err) {
      console.error('Fetch tickets error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getIdToken, user]);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTickets();
  }, [fetchTickets]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    try {
      setCreating(true);
      setError(null);

      const token = await getIdToken();
      const response = await fetch('http://localhost:5000/api/tickets', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create ticket');
      }

      setFormData({ subject: '', description: '', priority: 'normal' });
      setShowForm(false);
      fetchTickets();
    } catch (err) {
      console.error('Create ticket error:', err);
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'blue',
      in_progress: 'amber',
      resolved: 'green',
      closed: 'slate',
    };
    return colors[status] || 'slate';
  };

  const getStatusLabel = (status) => {
    const labels = {
      open: 'OPEN',
      in_progress: 'IN PROGRESS',
      resolved: 'RESOLVED',
      closed: 'CLOSED',
    };
    return labels[status] || status.toUpperCase();
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'slate',
      normal: 'blue',
      high: 'amber',
      urgent: 'red',
    };
    return colors[priority] || 'slate';
  };

  const openTickets = tickets.filter(t => t.status === 'open').length;
  const inProgressTickets = tickets.filter(t => t.status === 'in_progress').length;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="SUPPORT · TICKET MANAGEMENT"
          title="Support Tickets"
          description="Kelola pertanyaan, laporan masalah, dan permintaan bantuan."
          icon={MessageSquare}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <StatCard label="OPEN" value={openTickets} detail="Belum ditangani" />
          <StatCard label="IN PROGRESS" value={inProgressTickets} detail="Sedang ditangani" />
          <StatCard label="TOTAL" value={tickets.length} detail="Semua ticket" />
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
          >
            <Plus size={16} />
            Buat Ticket Baru
          </button>
        </div>

        {showForm && (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-display text-lg font-bold text-slate-900">Ticket Baru</h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <Field label="Subject">
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Judul masalah atau pertanyaan"
                />
              </Field>

              <Field label="Deskripsi">
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan masalah atau pertanyaan Anda..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </Field>

              <Field label="Priority">
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </Field>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500 disabled:bg-slate-400"
                >
                  {creating ? 'Membuat...' : 'Kirim Ticket'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-display font-bold text-slate-900">Daftar Ticket</h2>
            <p className="mt-1 text-xs text-slate-500">Riwayat pertanyaan dan laporan</p>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Memuat tickets...
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={48} className="mx-auto text-slate-300" />
              <p className="mt-4 text-sm text-slate-500">Belum ada ticket</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">TICKET</th>
                    <th className="px-5 py-3">SUBJECT</th>
                    <th className="px-5 py-3">PRIORITY</th>
                    <th className="px-5 py-3">STATUS</th>
                    <th className="px-5 py-3">CREATED</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="px-5 py-4 font-mono font-semibold text-slate-800">
                        {ticket.ticket_number}
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-slate-900">{ticket.subject}</div>
                        <div className="mt-1 text-slate-500 line-clamp-1">
                          {ticket.description}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Pill color={getPriorityColor(ticket.priority)}>
                          {ticket.priority.toUpperCase()}
                        </Pill>
                      </td>
                      <td className="px-5 py-4">
                        <Pill color={getStatusColor(ticket.status)}>
                          {getStatusLabel(ticket.status)}
                        </Pill>
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {new Date(ticket.created_at).toLocaleDateString('id-ID')}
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
