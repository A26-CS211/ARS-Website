import { useState, useEffect, useCallback } from "react";
import { ShoppingCart, Server, Check } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";

export default function Catalog() {
  const { user, getIdToken } = useAuth();
  const { showAlert } = useFeedbackModal();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addingToCart, setAddingToCart] = useState(null);

  const fetchCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/catalog');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch catalog');
      }

      setServices(data.services || []);
    } catch (err) {
      console.error('Fetch catalog error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Data loading is an external side effect and updates state when the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCatalog();
  }, [fetchCatalog]);

  const handleAddToCart = async (service) => {
    if (!user) {
      showAlert('Login terlebih dahulu untuk menambahkan ke keranjang', { type: "warning", title: "Login diperlukan" });
      return;
    }

    setAddingToCart(service.id);
    setError(null);

    try {
      const token = await getIdToken();
      const response = await fetch('http://localhost:5000/api/cart', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          item_type: 'service',
          service_id: service.id,
          item_name: service.name,
          price: service.base_price,
          quantity: 1,
          metadata: {
            category: service.category,
            specifications: service.specifications,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add to cart');
      }

      showAlert('Berhasil ditambahkan ke keranjang!', { type: "success", title: "Berhasil" });
    } catch (err) {
      console.error('Add to cart error:', err);
      setError(err.message);
    } finally {
      setAddingToCart(null);
    }
  };

  const groupedServices = services.reduce((acc, service) => {
    const category = service.category || 'Other';
    if (!acc[category]) acc[category] = [];
    acc[category].push(service);
    return acc;
  }, {});

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeading
          eyebrow="ARS SERVICES · CATALOG"
          title="Jasa Perakitan Server & IT"
          description="Paket jasa perakitan server profesional dengan garansi dan after-sales support."
          icon={Server}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-slate-500">Memuat katalog...</div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Server size={48} className="mx-auto text-slate-300" />
            <p className="mt-4 text-sm text-slate-500">Belum ada layanan tersedia</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedServices).map(([category, categoryServices]) => (
              <div key={category}>
                <h2 className="mb-4 font-display text-xl font-bold text-slate-900">{category}</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {categoryServices.map((service) => (
                    <div
                      key={service.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-lg"
                    >
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-lg font-bold text-slate-900">
                            {service.name}
                          </h3>
                          <Pill color="blue">{service.category}</Pill>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">{service.description}</p>

                        {service.specifications && (
                          <div className="mt-4 space-y-2">
                            {Object.entries(service.specifications).map(([key, value]) => (
                              <div key={key} className="flex items-start gap-2 text-xs">
                                <Check size={14} className="mt-0.5 shrink-0 text-green-600" />
                                <span className="text-slate-600">
                                  <span className="font-semibold capitalize">{key}:</span> {value}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-5 border-t border-slate-100 pt-5">
                          <div className="flex items-end justify-between gap-3">
                            <div>
                              <p className="text-xs text-slate-500">Harga mulai dari</p>
                              <p className="font-mono text-2xl font-bold text-slate-900">
                                Rp {parseFloat(service.base_price).toLocaleString('id-ID')}
                              </p>
                            </div>
                            <button
                              onClick={() => handleAddToCart(service)}
                              disabled={addingToCart === service.id}
                              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500 disabled:bg-slate-400"
                            >
                              <ShoppingCart size={16} />
                              {addingToCart === service.id ? 'Adding...' : 'Tambah'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
