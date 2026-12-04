import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";

export default function Cart() {
  const { user, getIdToken } = useAuth();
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
      const token = await getIdToken();
      const response = await fetch('http://localhost:5000/api/cart', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch cart');
      }

      setCartItems(data.items || []);
      setTotal(parseFloat(data.total) || 0);
    } catch (err) {
      console.error('Fetch cart error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) fetchCart();
  }, [fetchCart, user]);

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdating(itemId);
    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/api/cart/${itemId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (response.ok) {
        fetchCart();
      }
    } catch (err) {
      console.error('Update quantity error:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (!(await showConfirm('Hapus item dari keranjang?', { title: "Hapus item?", confirmLabel: "Hapus" }))) return;

    try {
      const token = await getIdToken();
      const response = await fetch(`http://localhost:5000/api/cart/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        fetchCart();
      }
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
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <ShoppingCart size={48} className="mx-auto text-slate-300" />
            <p className="mt-4 text-sm text-slate-500">Login untuk melihat keranjang</p>
            <Link
              to="/login"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500"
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
          eyebrow="CHECKOUT · KERANJANG BELANJA"
          title="Keranjang"
          description="Review item sebelum checkout dan lanjut ke pembayaran."
          icon={ShoppingCart}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-slate-500">Memuat keranjang...</div>
        ) : cartItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <ShoppingCart size={48} className="mx-auto text-slate-300" />
            <p className="mt-4 text-sm text-slate-500">Keranjang kosong</p>
            <Link
              to="/catalog"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500"
            >
              Lihat Katalog <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {item.item_name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">{item.item_type}</p>
                      <p className="mt-2 font-mono text-xl font-bold text-blue-600">
                        Rp {parseFloat(item.price).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-700">Jumlah:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={updating === item.id || item.quantity <= 1}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:bg-slate-100"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-mono text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={updating === item.id}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:bg-slate-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="ml-auto text-sm text-slate-600">
                      Subtotal: <span className="font-bold">
                        Rp {(parseFloat(item.price) * item.quantity).toLocaleString('id-ID')}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
              <h2 className="font-display text-xl font-bold">Ringkasan</h2>

              <div className="mt-5 space-y-3 border-y border-slate-800 py-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total item</span>
                  <span className="font-bold">{cartItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="font-mono font-bold">
                    Rp {total.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="py-5">
                <p className="text-xs text-slate-400">Total pembayaran</p>
                <p className="mt-1 font-mono text-3xl font-bold">
                  Rp {total.toLocaleString('id-ID')}
                </p>
              </div>

              <button
                onClick={handleCheckout}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-bold text-white hover:bg-green-500"
              >
                Lanjut ke Checkout <ArrowRight size={16} />
              </button>

              <p className="mt-3 text-center font-mono text-[9px] text-slate-500">
                SECURE CHECKOUT
              </p>
            </aside>
          </div>
        )}
      </div>
    </Layout>
  );
}
