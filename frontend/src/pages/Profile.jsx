import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, MapPin, Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, StatCard } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";

const EMPTY_ADDRESS = {
  label: "Rumah", full_name: "", phone: "", address_line1: "", address_line2: "",
  city: "", province: "", postal_code: "", is_default: false,
};

const tabs = [
  ["overview", "Ringkasan"],
  ["addresses", "Alamat saya"],
  ["orders", "Pesanan"],
  ["settings", "Pengaturan"],
];

export default function Profile() {
  const { user } = useAuth();
  const { showAlert, showConfirm } = useFeedbackModal();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = tabs.some(([key]) => key === searchParams.get("tab")) ? searchParams.get("tab") : "overview";
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [editingAddress, setEditingAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);

  const fetchProfileData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [ordersRes, invoicesRes, addressesRes] = await Promise.all([
        api.get('/orders'),
        api.get('/invoices'),
        api.get('/addresses'),
      ]);
      setOrders(ordersRes.data.orders || []);
      setInvoices(invoicesRes.data.invoices || []);
      setAddresses(addressesRes.data.addresses || []);
    } catch (error) {
      showAlert(error.response?.data?.error || error.message || "Data profil gagal dimuat", { type: "error", title: "Gagal memuat profil" });
    } finally {
      setLoading(false);
    }
  }, [showAlert, user]);

  useEffect(() => {
    // Profile data is loaded from authenticated API endpoints.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProfileData();
  }, [fetchProfileData]);

  const activeOrders = orders.filter((order) => ["pending", "processing", "production"].includes(order.status)).length;
  const unpaidInvoices = invoices.filter((invoice) => invoice.status === "unpaid").length;
  const recentOrders = orders.slice(0, 5);
  const defaultAddress = useMemo(() => addresses.find((address) => address.is_default), [addresses]);

  const changeTab = (tab) => setSearchParams({ tab });
  const updateForm = (event) => setAddressForm({ ...addressForm, [event.target.name]: event.target.value });

  const saveAddress = async (event) => {
    event.preventDefault();
    setSavingAddress(true);
    try {
      if (editingAddress) {
        await api.put(`/addresses/${editingAddress.id}`, addressForm);
      } else {
        await api.post('/addresses', addressForm);
      }
      fetchProfileData();
      setEditingAddress(null);
      setAddressForm(EMPTY_ADDRESS);
      showAlert("Alamat berhasil disimpan.", { type: "success", title: "Alamat tersimpan" });
    } catch (error) {
      showAlert(error.response?.data?.error || error.message, { type: "error", title: "Gagal menyimpan alamat" });
    } finally {
      setSavingAddress(false);
    }
  };

  const editAddress = (address) => {
    setEditingAddress(address);
    setAddressForm({ ...EMPTY_ADDRESS, ...address });
  };

  const deleteAddress = async (address) => {
    if (!(await showConfirm(`Hapus alamat ${address.label || "ini"}?`, { title: "Hapus alamat?", confirmLabel: "Hapus" }))) return;
    try {
      await api.delete(`/addresses/${address.id}`);
      fetchProfileData();
      showAlert("Alamat berhasil dihapus.", { type: "success", title: "Alamat dihapus" });
    } catch (error) {
      showAlert(error.response?.data?.error || error.message, { type: "error", title: "Gagal menghapus alamat" });
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading eyebrow="AKUN · PROFIL SAYA" title="Profil Saya" description="Kelola akun, alamat pengiriman, dan aktivitas pesanan Anda." icon={UserRound} />
        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3">
            <div className="mb-3 rounded-xl bg-slate-950 p-4 text-white"><p className="text-xs text-blue-200">Akun aktif</p><p className="mt-1 truncate font-semibold">{user?.name || user?.email}</p><p className="mt-1 truncate text-xs text-slate-400">{user?.email}</p></div>
            <nav className="grid gap-1" aria-label="Menu profil">
              {tabs.map(([key, label]) => <button key={key} type="button" onClick={() => changeTab(key)} className={`rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${activeTab === key ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`}>{label}</button>)}
            </nav>
          </aside>

          <main className="min-w-0">
            {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Memuat profil...</div> : (
              <>
                {activeTab === "overview" && <Overview orders={orders} recentOrders={recentOrders} activeOrders={activeOrders} unpaidInvoices={unpaidInvoices} defaultAddress={defaultAddress} changeTab={changeTab} />}
                {activeTab === "addresses" && <AddressBook addresses={addresses} form={addressForm} editingAddress={editingAddress} saving={savingAddress} updateForm={updateForm} saveAddress={saveAddress} editAddress={editAddress} deleteAddress={deleteAddress} cancelEdit={() => { setEditingAddress(null); setAddressForm(EMPTY_ADDRESS); }} />}
                {activeTab === "orders" && <OrdersPanel orders={orders} selectedOrderId={selectedOrderId} onSelect={setSelectedOrderId} />}
                {activeTab === "settings" && <Settings user={user} />}
              </>
            )}
          </main>
        </div>
      </div>
    </Layout>
  );
}

function Overview({ orders, recentOrders, activeOrders, unpaidInvoices, defaultAddress, changeTab }) {
  return <>
    <div className="mb-6 grid gap-3 sm:grid-cols-3"><StatCard label="ORDER AKTIF" value={activeOrders} detail="Dalam proses" /><StatCard label="INVOICE" value={unpaidInvoices} detail="Belum dibayar" /><StatCard label="TOTAL ORDER" value={orders.length} detail="Semua waktu" /></div>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="font-display font-bold text-slate-900">Order terbaru</h2><p className="mt-1 text-xs text-slate-500">Pantau aktivitas pesanan Anda.</p></div><button type="button" onClick={() => changeTab("orders")} className="text-xs font-bold text-blue-600 hover:text-blue-700">Lihat semua</button></div>{recentOrders.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead className="bg-slate-50 font-mono text-[9px] tracking-wider text-slate-400"><tr><th className="px-5 py-3">ORDER</th><th className="px-5 py-3">ITEM</th><th className="px-5 py-3">STATUS</th><th className="px-5 py-3">ESTIMASI</th></tr></thead><tbody className="divide-y divide-slate-100">{recentOrders.map((order) => <tr key={order.id}><td className="px-5 py-4 font-mono font-semibold text-blue-700">{order.order_number}</td><td className="px-5 py-4 text-slate-600">{order.item_name}</td><td className="px-5 py-4"><Pill color={order.status === "completed" ? "green" : "blue"}>{order.status}</Pill></td><td className="px-5 py-4 text-slate-600">{order.estimated_cost ? `Rp ${Number(order.estimated_cost).toLocaleString("id-ID")}` : "-"}</td></tr>)}</tbody></table></div> : <div className="p-8 text-center text-sm text-slate-500">Belum ada order. <Link className="font-semibold text-blue-600" to="/slicing">Mulai slicing model</Link></div>}</section>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-4"><div><div className="flex items-center gap-2"><MapPin size={17} className="text-blue-600" /><h2 className="font-display font-bold text-slate-900">Alamat utama</h2></div><p className="mt-2 text-sm text-slate-600">{defaultAddress ? `${defaultAddress.full_name} · ${defaultAddress.phone}` : "Belum ada alamat utama"}</p><p className="mt-1 text-xs text-slate-500">{defaultAddress ? `${defaultAddress.address_line1}, ${defaultAddress.city}, ${defaultAddress.province} ${defaultAddress.postal_code}` : "Tambahkan alamat untuk mempercepat checkout."}</p></div><button type="button" onClick={() => changeTab("addresses")} className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Kelola alamat</button></div></section>
  </>;
}

function AddressBook({ addresses, form, editingAddress, saving, updateForm, saveAddress, editAddress, deleteAddress, cancelEdit }) {
  return <div className="space-y-5"><section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><div><h2 className="font-display text-lg font-bold text-slate-900">Alamat saya</h2><p className="mt-1 text-xs text-slate-500">Simpan beberapa alamat untuk checkout yang lebih cepat.</p></div><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{addresses.length} alamat</span></div><div className="mt-5 grid gap-3">{addresses.length ? addresses.map((address) => <div key={address.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><h3 className="font-semibold text-slate-900">{address.label || "Alamat"}</h3>{address.is_default && <Pill color="green">Utama</Pill>}</div><p className="mt-2 text-sm font-semibold text-slate-700">{address.full_name} · {address.phone}</p><p className="mt-1 text-xs leading-5 text-slate-500">{address.address_line1}{address.address_line2 ? `, ${address.address_line2}` : ""}, {address.city}, {address.province} {address.postal_code}</p></div><div className="flex gap-2"><button type="button" onClick={() => editAddress(address)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Pencil size={13} />Edit</button><button type="button" onClick={() => deleteAddress(address)} className="inline-flex items-center gap-1 rounded-lg border border-red-100 bg-red-50 px-2.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"><Trash2 size={13} />Hapus</button></div></div></div>) : <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Belum ada alamat tersimpan.</div>}</div></section><AddressForm form={form} editingAddress={editingAddress} saving={saving} updateForm={updateForm} saveAddress={saveAddress} cancelEdit={cancelEdit} /></div>;
}

function AddressForm({ form, editingAddress, saving, updateForm, saveAddress, cancelEdit }) {
  const fields = [["full_name", "Nama penerima"], ["phone", "Nomor telepon"], ["address_line1", "Alamat lengkap"], ["address_line2", "Detail alamat (opsional)"], ["city", "Kota / Kabupaten"], ["province", "Provinsi"], ["postal_code", "Kode pos"]];
  return <section className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><Plus size={18} className="text-blue-600" /><h2 className="font-display font-bold text-slate-900">{editingAddress ? "Edit alamat" : "Tambah alamat baru"}</h2></div><form onSubmit={saveAddress} className="mt-5 grid gap-4 sm:grid-cols-2"> <label className="text-xs font-semibold text-slate-700">Label alamat<select name="label" value={form.label} onChange={updateForm} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal"><option>Rumah</option><option>Kantor</option><option>Lainnya</option></select></label>{fields.map(([name, label]) => <label key={name} className={`text-xs font-semibold text-slate-700 ${name === "address_line1" || name === "address_line2" ? "sm:col-span-2" : ""}`}>{label}<input required={!name.includes("line2")} name={name} value={form[name] || ""} onChange={updateForm} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal" /></label>)}<label className="flex items-center gap-2 text-xs font-semibold text-slate-700 sm:col-span-2"><input type="checkbox" name="is_default" checked={Boolean(form.is_default)} onChange={(event) => updateForm({ target: { name: "is_default", value: event.target.checked } })} />Jadikan alamat utama</label><div className="flex justify-end gap-2 sm:col-span-2">{editingAddress && <button type="button" onClick={cancelEdit} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700">Batal</button>}<button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-60">{saving ? "Menyimpan..." : <><Check size={14} />Simpan alamat</>}</button></div></form></section>;
}

const ORDER_STATUS = { pending: "Menunggu", processing: "Diproses", production: "Dalam produksi", qc: "Quality check", completed: "Selesai", cancelled: "Dibatalkan" };
const ORDER_STEPS = [ ["pending", "Order diterima"], ["processing", "Review teknis"], ["production", "Produksi"], ["qc", "QC & serah terima"] ];

function OrdersPanel({ orders, selectedOrderId, onSelect }) {
  const selectedOrder = orders.find((order) => order.id === selectedOrderId) || orders[0];
  const orderMetadata = typeof selectedOrder?.metadata === "string"
    ? JSON.parse(selectedOrder.metadata || "{}")
    : selectedOrder?.metadata || {};
  const material = selectedOrder?.material || orderMetadata.material;
  const color = selectedOrder?.color || orderMetadata.color || orderMetadata.warna;
  const preset = selectedOrder?.preset || orderMetadata.preset;
  const infill = selectedOrder?.infill ?? orderMetadata.infill;
  const pattern = selectedOrder?.pattern || orderMetadata.pattern;
  const estimatedTime = selectedOrder?.estimated_time ?? orderMetadata.estimated_time;
  const formatMoney = (value) => value ? `Rp ${Number(value).toLocaleString("id-ID")}` : "-";
  const selectedIndex = ["pending", "processing", "production", "qc", "completed"].indexOf(selectedOrder?.status);

  return <div className="space-y-5">
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 p-5"><h2 className="font-display font-bold text-slate-900">Semua pesanan</h2><p className="mt-1 text-xs text-slate-500">Pilih pesanan untuk melihat detail dan progresnya.</p></div>
      {orders.length ? <div className="divide-y divide-slate-100">{orders.map((order) => <button key={order.id} type="button" aria-pressed={selectedOrderId === order.id} onClick={() => onSelect(order.id)} className={`flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left transition hover:bg-slate-50 ${selectedOrderId === order.id ? "bg-blue-50/70" : ""}`}><span><span className="block font-mono text-sm font-bold text-blue-700">{order.order_number}</span><span className="mt-1 block text-xs text-slate-500">{order.item_name}</span></span><Pill color={order.status === "completed" ? "green" : "blue"}>{ORDER_STATUS[order.status] || order.status}</Pill></button>)}</div> : <p className="p-8 text-center text-sm text-slate-500">Belum ada pesanan.</p>}
    </section>
    {selectedOrder && <section role="region" aria-label="Detail pesanan" className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4"><div><p className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-600">Detail pesanan</p><h2 className="mt-1 font-display text-lg font-bold text-slate-900">{selectedOrder.order_number}</h2></div><Pill color={selectedOrder.status === "completed" ? "green" : "blue"}>{ORDER_STATUS[selectedOrder.status] || selectedOrder.status}</Pill></div>
      <div className="grid gap-4 py-5 sm:grid-cols-2"><DetailField label="Nama item" value={selectedOrder.item_name} /><DetailField label="Material" value={material || "-"} /><DetailField label="Warna" value={color || "-"} /><DetailField label="Preset" value={preset || "-"} /><DetailField label="Infill · pola" value={infill != null ? `${pattern || "-"} · ${infill}%` : pattern || "-"} /><DetailField label="Estimasi biaya" value={formatMoney(selectedOrder.estimated_cost)} /><DetailField label="Estimasi waktu" value={estimatedTime != null ? `${estimatedTime} menit` : "-"} /></div>
      <div className="border-t border-slate-100 pt-4"><h3 className="text-sm font-bold text-slate-900">Progres pesanan</h3><ol className="mt-4 grid gap-3 sm:grid-cols-4">{ORDER_STEPS.map(([key, label], index) => <li key={key} className="flex items-center gap-2 text-xs"><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${index <= selectedIndex ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"}`}>{index < selectedIndex ? "✓" : index + 1}</span><span className={index <= selectedIndex ? "font-semibold text-slate-800" : "text-slate-400"}>{label}</span></li>)}</ol></div>
    </section>}
  </div>;
}

function DetailField({ label, value }) { return <div><p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 text-sm font-semibold text-slate-800">{value}</p></div>; }
function Settings({ user }) { return <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-display text-lg font-bold text-slate-900">Pengaturan akun</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-slate-400">Nama</p><p className="mt-1 font-semibold text-slate-800">{user?.name || "Belum diatur"}</p></div><div><p className="text-xs text-slate-400">Email</p><p className="mt-1 font-semibold text-slate-800">{user?.email || "-"}</p></div></div><p className="mt-6 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">Perubahan identitas akun dapat dilakukan melalui pengaturan akun autentikasi.</p></section>; }
