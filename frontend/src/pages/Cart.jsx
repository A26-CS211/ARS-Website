import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Trash2, Plus, Minus } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, SummaryRow } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";

export default function Cart() {
  const { user } = useAuth();
  const { showConfirm } = useFeedbackModal();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null);

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/cart');
      setCartItems(response.data.items || []);
      setTotal(parseFloat(response.data.total) || 0);
    } catch (err) {
      console.error('Fetch cart error:', err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchCart();
  }, [fetchCart, user]);

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdating(itemId);
    try {
      await api.put(`/cart/${itemId}`, { quantity: newQuantity });
      fetchCart();
    } catch (err) {
      console.error('Update quantity error:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (!(await showConfirm('Hapus item dari keranjang?', { title: "Hapus item?", confirmLabel: "Hapus" }))) return;

    try {
      await api.delete(`/cart/${itemId}`);
      fetchCart();
    } catch (err) {
      console.error('Remove item error:', err);
    }
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (!user) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-[2px] border border-slate-200 bg-white p-10 text-center shadow-card sm:p-12">
            <ShoppingCart size={40} className="mx-auto text-slate-300" />
            <p className="mt-4 text-sm text-slate-500">Login untuk melihat keranjang</p>
            <Link
              to="/login"
              className="btn-industrial mt-5 inline-flex items-center gap-2 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
            >
              Login
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="Checkout · keranjang belanja"
          title="Keranjang"
          description="Review item sebelum checkout dan lanjut ke pembayaran."
          icon={ShoppingCart}
        />

        {error && (
          <div className="mb-6 rounded-[2px] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Memuat keranjang...</div>
        ) : cartItems.length === 0 ? (
          <div className="rounded-[2px] border border-slate-200 bg-white p-10 text-center shadow-card sm:p-12">
            <ShoppingCart size={40} className="mx-auto text-slate-300" />
            <p className="mt-4 text-sm text-slate-500">Keranjang kosong</p>
            <Link
              to="/catalog"
              className="btn-industrial mt-5 inline-flex items-center gap-2 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
            >
              Lihat katalog
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="divide-y divide-slate-100 rounded-[2px] border border-slate-200 bg-white shadow-card">
              {cartItems.map((item) => (
                <div key={item.id} className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-display text-lg font-bold tracking-tight text-slate-950">
                        {item.item_name}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-slate-500">{item.item_type}</p>
                      <p className="mt-2 font-mono text-xl font-bold text-slate-950">
                        Rp {parseFloat(item.price).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="rounded-[2px] border border-transparent p-2 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Hapus ${item.item_name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-semibold text-slate-700">Jumlah</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={updating === item.id || item.quantity <= 1}
                        className="grid h-8 w-8 place-items-center rounded-[2px] border border-slate-200 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-300"
                        aria-label="Kurangi jumlah"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-6 text-center font-mono text-sm font-bold text-slate-950">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={updating === item.id}
                        className="grid h-8 w-8 place-items-center rounded-[2px] border border-slate-200 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-300"
                        aria-label="Tambah jumlah"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="ml-auto text-sm text-slate-600">
                      Subtotal{" "}
                      <span className="font-mono font-bold text-slate-950">
                        Rp {(parseFloat(item.price) * item.quantity).toLocaleString('id-ID')}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <aside className="panel-amber-edge h-fit rounded-[2px] bg-slate-950 p-6 text-white">
              <p className="flex items-center gap-2 font-mono text-xs text-slate-400">
                <span className="mark-amber h-1.5 w-1.5 rotate-45" aria-hidden="true" />
                Ringkasan belanja
              </p>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight">Ringkasan</h2>

              <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-xs">
                <SummaryRow label="Total item" value={cartItems.length} />
                <SummaryRow
                  label="Subtotal"
                  value={`Rp ${total.toLocaleString('id-ID')}`}
                />
              </div>

              <div className="py-5">
                <p className="text-xs text-slate-400">Total pembayaran</p>
                <p className="mt-1 font-mono text-3xl font-bold">
                  Rp {total.toLocaleString('id-ID')}
                </p>
              </div>

              <button
                onClick={handleCheckout}
                className="btn-industrial flex w-full items-center justify-center gap-2 rounded-[4px] bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
              >
                Lanjut ke checkout
              </button>

              <p className="mt-3 text-center font-mono text-[10px] text-slate-500">
                Pembayaran diverifikasi admin
              </p>
            </aside>
          </div>
        )}
      </div>
    </Layout>
  );
}
