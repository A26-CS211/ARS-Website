import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, AlertCircle } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Field } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";

export default function Checkout() {
  const { user, getIdToken } = useAuth();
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
      const token = await getIdToken();

      const [cartRes, addressRes] = await Promise.all([
        fetch('http://localhost:5000/api/cart', {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch('http://localhost:5000/api/addresses', {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
      ]);

      const cartData = await cartRes.json();
      const addressData = await addressRes.json();

      setCartItems(cartData.items || []);
      setTotal(parseFloat(cartData.total) || 0);
      setAddresses(addressData.addresses || []);

      const defaultAddr = addressData.addresses?.find(a => a.is_default);
      if (defaultAddr) setSelectedAddress(defaultAddr.id);
    } catch (err) {
      console.error('Fetch data error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) fetchData();
  }, [fetchData, user]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const token = await getIdToken();
      const response = await fetch('http://localhost:5000/api/addresses', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(addressForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save address');
      }

      setShowAddressForm(false);
      fetchData();
      setAddressForm({
        label: '', full_name: '', phone: '', address_line1: '', address_line2: '',
        city: '', province: '', postal_code: '', is_default: false,
      });
    } catch (err) {
      console.error('Save address error:', err);
      setError(err.message);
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
      const token = await getIdToken();

      const response = await fetch('http://localhost:5000/api/checkout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ address_id: selectedAddress }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Checkout gagal');

      const firstInvoice = data.invoices?.[0];
      if (!firstInvoice) throw new Error('Invoice tidak berhasil dibuat');
      navigate(`/payment/${firstInvoice.id}`);
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.message || 'Checkout gagal');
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
          <p className="text-slate-500">Memuat...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="CHECKOUT · PEMBAYARAN"
          title="Checkout"
          description="Konfirmasi alamat pengiriman dan selesaikan pembayaran."
          icon={CreditCard}
        />

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {/* Address Selection */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">Alamat Pengiriman</h2>
                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="text-sm font-bold text-blue-600 hover:text-blue-500"
                >
                  {showAddressForm ? 'Batal' : '+ Tambah Alamat'}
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
                    <Field label="Nama Lengkap">
                      <input
                        type="text"
                        required
                        value={addressForm.full_name}
                        onChange={(e) => setAddressForm({ ...addressForm, full_name: e.target.value })}
                      />
                    </Field>
                    <Field label="Nomor Telepon">
                      <input
                        type="tel"
                        required
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      />
                    </Field>
                  </div>
                  <Field label="Alamat Lengkap">
                    <input
                      type="text"
                      required
                      value={addressForm.address_line1}
                      onChange={(e) => setAddressForm({ ...addressForm, address_line1: e.target.value })}
                      placeholder="Jalan, No. Rumah, RT/RW"
                    />
                  </Field>
                  <Field label="Detail Alamat (opsional)">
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
                    <Field label="Kode Pos">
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
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500"
                  >
                    Simpan Alamat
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
                      className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition ${
                        selectedAddress === addr.id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 hover:bg-slate-50'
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
                          <span className="font-bold text-slate-900">{addr.full_name}</span>
                          {addr.label && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                              {addr.label}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{addr.phone}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {addr.address_line1}
                          {addr.address_line2 && `, ${addr.address_line2}`}
                        </p>
                        <p className="text-sm text-slate-600">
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
          <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
            <h2 className="font-display text-xl font-bold">Ringkasan Order</h2>

            <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-sm">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-slate-400">
                    {item.item_name} x{item.quantity}
                  </span>
                  <span className="font-mono font-bold">
                    Rp {(parseFloat(item.price) * item.quantity).toLocaleString('id-ID')}
                  </span>
                </div>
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
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-bold text-white hover:bg-green-500 disabled:bg-slate-700"
            >
              {processing ? 'Memproses...' : 'Bayar Sekarang'}
            </button>

            <p className="mt-3 text-center font-mono text-[9px] text-slate-500">
              SECURE PAYMENT
            </p>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
