import { useState, useEffect, useCallback } from "react";
import { MessageSquare, Plus } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard, Field } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import api from "../lib/api.js";

export default function Ticket() {
  const { user } = useAuth();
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
      const response = await api.get('/tickets');
      setTickets(response.data.tickets || []);
    } catch (err) {
      console.error('Fetch tickets error:', err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    try {
      setCreating(true);
      setError(null);

      const response = await api.post('/tickets', formData);

      setFormData({ subject: '', description: '', priority: 'normal' });
      setShowForm(false);
      fetchTickets();
    } catch (err) {
      console.error('Create ticket error:', err);
      setError(err.response?.data?.error || err.message);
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
      open: 'Terbuka',
      in_progress: 'Diproses',
      resolved: 'Selesai',
      closed: 'Ditutup',
    };
    return labels[status] || status;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'slate',
      normal: 'blue',
      high: 'amber',
      urgent: 'amber',
    };
    return colors[priority] || 'slate';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      low: 'Rendah',
      normal: 'Normal',
      high: 'Tinggi',
      urgent: 'Mendesak',
    };
    return labels[priority] || priority;
  };

  const openTickets = tickets.filter(t => t.status === 'open').length;
  const inProgressTickets = tickets.filter(t => t.status === 'in_progress').length;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="Layanan · Tiket dukungan"
          title="Tiket dukungan"
          description="Kelola pertanyaan, laporan masalah, dan permintaan bantuan."
          icon={MessageSquare}
        />

        {error && (
          <div className="mb-6 rounded-[2px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <StatCard label="Terbuka" value={openTickets} detail="Belum ditangani" />
          <StatCard label="Diproses" value={inProgressTickets} detail="Sedang ditangani" />
          <StatCard label="Total" value={tickets.length} detail="Semua tiket" />
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-industrial inline-flex items-center gap-2 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
          >
            <Plus size={16} />
            Buat tiket baru
          </button>
        </div>

        {showForm && (
          <div className="mb-6 rounded-[2px] border border-slate-200 bg-white p-5 shadow-card sm:p-6">
            <span className="font-mono text-xs text-slate-500">Formulir</span>
            <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-slate-950">Tiket baru</h3>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <Field label="Subjek">
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Judul masalah atau pertanyaan"
                  className="w-full rounded-[2px] border border-slate-200 px-3 py-2.5 text-sm"
                />
              </Field>

              <Field label="Deskripsi">
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan masalah atau pertanyaan Anda..."
                  className="w-full rounded-[2px] border border-slate-200 px-3 py-2.5 text-sm"
                />
              </Field>

              <Field label="Prioritas">
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full rounded-[2px] border border-slate-200 px-3 py-2.5 text-sm"
                >
                  <option value="low">Rendah</option>
                  <option value="normal">Normal</option>
                  <option value="high">Tinggi</option>
                  <option value="urgent">Mendesak</option>
                </select>
              </Field>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={creating}
                  className="btn-industrial rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  {creating ? 'Membuat...' : 'Kirim tiket'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-[4px] border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="ticket-edge overflow-hidden rounded-[2px] border border-slate-200 bg-white shadow-card">
          <div className="border-b border-slate-200 p-5">
            <span className="font-mono text-xs text-slate-500">Riwayat</span>
            <h2 className="mt-2 font-display font-bold tracking-tight text-slate-950">Daftar tiket</h2>
            <p className="mt-1 text-xs text-slate-500">Riwayat pertanyaan dan laporan</p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500 sm:p-12">
              Memuat tiket...
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-10 text-center sm:p-12">
              <MessageSquare size={48} className="mx-auto text-slate-300" />
              <p className="mt-4 text-sm text-slate-500">Belum ada tiket</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="bg-slate-50 font-mono text-[10px] text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Tiket</th>
                    <th className="px-5 py-3 font-medium">Subjek</th>
                    <th className="px-5 py-3 font-medium">Prioritas</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Dibuat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="px-5 py-4 font-mono font-bold text-slate-950">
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
                          {getPriorityLabel(ticket.priority)}
                        </Pill>
                      </td>
                      <td className="px-5 py-4">
                        <Pill color={getStatusColor(ticket.status)}>
                          {getStatusLabel(ticket.status)}
                        </Pill>
                      </td>
                      <td className="px-5 py-4 font-mono text-slate-500">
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