import { useState, useEffect, useCallback } from "react";
import { Users, Shield, AlertCircle } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";

export default function UserManagement() {
  const { user, getIdToken } = useAuth();
  const { showAlert, showConfirm } = useFeedbackModal();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const token = await getIdToken();
      const response = await fetch('http://localhost:5000/auth/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch users');
      }

      setUsers(data.users || []);
    } catch (err) {
      console.error('Fetch users error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getIdToken, user]);

  const handleUpdateRole = async (userId, newRole) => {
    if (!user) return;

    if (!(await showConfirm(`Ubah role user ini menjadi ${newRole}?`, { title: "Ubah role user?", confirmLabel: "Ubah role" }))) return;

    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/auth/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update role');
      }

      showAlert('Role berhasil diupdate', { type: "success", title: "Berhasil" });
      fetchUsers();
    } catch (err) {
      console.error('Update role error:', err);
      showAlert(err.message, { type: "error" });
    }
  };

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [fetchUsers]);

  const handleUpdateStatus = async (targetUser) => {
    if (!user || user.id === targetUser.id) return;

    const nextStatus = targetUser.status === 'active' ? 'disabled' : 'active';
    if (!(await showConfirm(`${nextStatus === 'active' ? 'Aktifkan' : 'Nonaktifkan'} user ini?`, { title: "Ubah status user?", confirmLabel: nextStatus === 'active' ? "Aktifkan" : "Nonaktifkan" }))) return;

    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/auth/users/${targetUser.id}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update user status');
      fetchUsers();
    } catch (err) {
      console.error('Update user status error:', err);
      showAlert(err.message, { type: "error" });
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      user: 'slate',
      admin: 'blue',
      superadmin: 'purple',
    };
    return colors[role] || 'slate';
  };

  const userCount = users.filter(u => u.role === 'user').length;
  const adminCount = users.filter(u => u.role === 'admin').length;
  const superadminCount = users.filter(u => u.role === 'superadmin').length;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="SUPERADMIN · USER MANAGEMENT"
          title="Manage Users"
          description="Kelola user accounts dan role permissions."
          icon={Shield}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          </div>
        )}

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="TOTAL USERS" value={users.length} detail="Registered" />
          <StatCard label="REGULAR USERS" value={userCount} detail="Role: user" />
          <StatCard label="ADMINS" value={adminCount} detail="Role: admin" />
          <StatCard label="SUPERADMINS" value={superadminCount} detail="Role: superadmin" />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-display font-bold text-slate-900">User List</h2>
            <p className="mt-1 text-xs text-slate-500">Manage roles and permissions</p>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Memuat users...
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center">
              <Users size={48} className="mx-auto text-slate-300" />
              <p className="mt-4 text-sm text-slate-500">Belum ada users</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">EMAIL</th>
                    <th className="px-5 py-3">NAME</th>
                    <th className="px-5 py-3">ROLE</th>
                    <th className="px-5 py-3">STATUS</th>
                    <th className="px-5 py-3">REGISTERED</th>
                    <th className="px-5 py-3">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-4 font-mono text-slate-500">#{u.id}</td>
                      <td className="px-5 py-4 font-semibold text-slate-800">{u.email}</td>
                      <td className="px-5 py-4 text-slate-600">{u.full_name || '-'}</td>
                      <td className="px-5 py-4">
                        <Pill color={getRoleColor(u.role)}>
                          {u.role.toUpperCase()}
                        </Pill>
                      </td>
                      <td className="px-5 py-4">
                        <span className={u.status === 'active' ? 'text-emerald-600' : 'text-red-600'}>
                          {u.status === 'active' ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {new Date(u.created_at).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-5 py-4">
                        {user?.id !== u.id && (
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                            className="rounded border border-slate-200 px-2 py-1 text-xs"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="superadmin">Superadmin</option>
                          </select>
                        )}
                        {user?.id === u.id && (
                          <span className="text-slate-400 text-xs">You</span>
                        )}
                        {user?.id !== u.id && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(u)}
                            className="ml-3 text-xs font-semibold text-blue-600 hover:underline"
                          >
                            {u.status === 'active' ? 'Disable' : 'Enable'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex gap-3">
            <AlertCircle size={20} className="text-amber-600 shrink-0" />
            <div className="text-sm text-amber-800">
              <p className="font-semibold">Peringatan</p>
              <p className="mt-1 text-xs">
                Mengubah role user dapat mengubah akses mereka ke fitur admin dan superadmin.
                Pastikan Anda memahami implikasi sebelum mengubah role.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
