import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, AlertCircle } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill, Field, SummaryRow } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";

export default function Checkout() {
  const { user } = useAuth();
  const { showAlert } = useFeedbackModal();
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const [addressForm, setAddressForm] = useState({
    label: '',
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    province: '',
    postal_code: '',
    is_default: false,
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [cartRes, addressRes] = await Promise.all([
        api.get('/cart'),
        api.get('/addresses'),
      ]);

      setCartItems(cartRes.data.items || []);
      setTotal(parseFloat(cartRes.data.total) || 0);
      setAddresses(addressRes.data.addresses || []);

      const defaultAddr = addressRes.data.addresses?.find(a => a.is_default);
      if (defaultAddr) setSelectedAddress(defaultAddr.id);
    } catch (err) {
      console.error('Fetch data error:', err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchData();
  }, [fetchData, user]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      await api.post('/addresses', addressForm);
      setShowAddressForm(false);
      fetchData();
      setAddressForm({
        label: '', full_name: '', phone: '', address_line1: '', address_line2: '',
        city: '', province: '', postal_code: '', is_default: false,
      });
    } catch (err) {
      console.error('Save address error:', err);
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress) {
      showAlert('Pilih alamat pengiriman', { type: "warning", title: "Alamat belum dipilih" });
      return;
    }

    if (cartItems.length === 0) {
      showAlert('Keranjang kosong', { type: "warning", title: "Keranjang kosong" });
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const response = await api.post('/checkout', {
        address_id: selectedAddress,
        payment_method: "bank_transfer",
      });
      const firstInvoice = response.data.invoices?.[0];
      if (!firstInvoice) throw new Error('Invoice tidak berhasil dibuat');
      navigate(`/payment/${firstInvoice.id}`);
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.response?.data?.error || err.message || 'Checkout gagal');
    } finally {
      setProcessing(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl px-4 py-10 text-center">
          <p className="text-sm text-slate-500">Memuat...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="Checkout · pembayaran"
          title="Checkout"
          description="Konfirmasi alamat pengiriman dan selesaikan pembayaran."
          icon={CreditCard}
        />

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-[2px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {/* Address Selection */}
            <div className="rounded-[2px] border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight text-slate-950">Alamat pengiriman</h2>
                  <p className="mt-1 text-xs text-slate-500">Pilih alamat tujuan atau tambah alamat baru.</p>
                </div>
                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="shrink-0 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline"
                >
                  {showAddressForm ? 'Batal' : '+ Tambah alamat'}
                </button>
              </div>

              {showAddressForm && (
                <form onSubmit={handleSaveAddress} className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                  <Field label="Label (opsional)">
                    <input
                      type="text"
                      value={addressForm.label}
                      onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                      placeholder="Rumah, Kantor, dll"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nama lengkap">
                      <input
                        type="text"
                        required
                        value={addressForm.full_name}
                        onChange={(e) => setAddressForm({ ...addressForm, full_name: e.target.value })}
                      />
                    </Field>
                    <Field label="Nomor telepon">
                      <input
                        type="tel"
                        required
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      />
                    </Field>
                  </div>
                  <Field label="Alamat lengkap">
                    <input
                      type="text"
                      required
                      value={addressForm.address_line1}
                      onChange={(e) => setAddressForm({ ...addressForm, address_line1: e.target.value })}
                      placeholder="Jalan, No. Rumah, RT/RW"
                    />
                  </Field>
                  <Field label="Detail alamat (opsional)">
                    <input
                      type="text"
                      value={addressForm.address_line2}
                      onChange={(e) => setAddressForm({ ...addressForm, address_line2: e.target.value })}
                      placeholder="Blok, Unit, Patokan"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Kota">
                      <input
                        type="text"
                        required
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      />
                    </Field>
                    <Field label="Provinsi">
                      <input
                        type="text"
                        required
                        value={addressForm.province}
                        onChange={(e) => setAddressForm({ ...addressForm, province: e.target.value })}
                      />
                    </Field>
                    <Field label="Kode pos">
                      <input
                        type="text"
                        required
                        value={addressForm.postal_code}
                        onChange={(e) => setAddressForm({ ...addressForm, postal_code: e.target.value })}
                      />
                    </Field>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={addressForm.is_default}
                      onChange={(e) => setAddressForm({ ...addressForm, is_default: e.target.checked })}
                    />
                    <span className="text-slate-700">Jadikan alamat utama</span>
                  </label>
                  <button
                    type="submit"
                    className="btn-industrial rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
                  >
                    Simpan alamat
                  </button>
                </form>
              )}

              <div className="mt-5 space-y-3">
                {addresses.length === 0 ? (
                  <p className="text-sm text-slate-500">Belum ada alamat tersimpan</p>
                ) : (
                  addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer gap-3 rounded-[2px] border p-4 transition-colors ${
                        selectedAddress === addr.id
                          ? 'border-blue-600 bg-blue-50/60'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddress === addr.id}
                        onChange={() => setSelectedAddress(addr.id)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{addr.full_name}</span>
                          {addr.label && <Pill color="slate">{addr.label}</Pill>}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{addr.phone}</p>
                        <p className="text-sm leading-6 text-slate-600">
                          {addr.address_line1}
                          {addr.address_line2 && `, ${addr.address_line2}`}
                        </p>
                        <p className="text-sm leading-6 text-slate-600">
                          {addr.city}, {addr.province} {addr.postal_code}
                        </p>
                      </div>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Summary */}
          <aside className="panel-amber-edge h-fit rounded-[2px] bg-slate-950 p-6 text-white">
            <p className="flex items-center gap-2 font-mono text-xs text-slate-400">
              <span className="mark-amber h-1.5 w-1.5 rotate-45" aria-hidden="true" />
              Ringkasan order
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight">Pembayaran</h2>

            <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-xs">
              {cartItems.map((item) => (
                <SummaryRow
                  key={item.id}
                  label={`${item.item_name} x${item.quantity}`}
                  value={`Rp ${(parseFloat(item.price) * item.quantity).toLocaleString('id-ID')}`}
                />
              ))}
            </div>

            <div className="py-5">
              <p className="text-xs text-slate-400">Total pembayaran</p>
              <p className="mt-1 font-mono text-3xl font-bold">
                Rp {total.toLocaleString('id-ID')}
              </p>
            </div>

            <button
              onClick={handleCheckout}
              disabled={processing || !selectedAddress || cartItems.length === 0}
              className="btn-industrial flex w-full items-center justify-center gap-2 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {processing ? 'Memproses...' : 'Bayar Sekarang'}
            </button>

            <p className="mt-3 text-center font-mono text-[10px] text-slate-500">
              Transfer bank · verifikasi manual
            </p>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
