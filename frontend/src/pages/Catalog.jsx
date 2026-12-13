import { useState, useEffect, useCallback, useRef } from "react";
import { ShoppingCart, Server, Check } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";
import { PageHeading, Pill } from "../components/ui/index.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useFeedbackModal } from "../components/ui/FeedbackModal.jsx";
import api from "../lib/api.js";

export default function Catalog() {
  const { user } = useAuth();
  const { showAlert } = useFeedbackModal();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addingToCart, setAddingToCart] = useState(null);
  const [addedToCart, setAddedToCart] = useState(null);
  const confirmTimer = useRef(null);

  const fetchCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/catalog');
      setServices(response.data.services || []);
    } catch (err) {
      console.error('Fetch catalog error:', err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => () => window.clearTimeout(confirmTimer.current), []);

  const handleAddToCart = async (service) => {
    if (!user) {
      showAlert('Login terlebih dahulu untuk menambahkan ke keranjang', { type: "warning", title: "Login diperlukan" });
      return;
    }

    // Ignore repeat clicks while the request is running or the tick is showing,
    // otherwise the same service lands in the cart twice.
    if (addingToCart === service.id || addedToCart === service.id) return;

    setAddingToCart(service.id);
    setError(null);

    try {
      await api.post('/cart', {
        item_type: 'onsite_service',
        service_id: service.id,
        item_name: service.name,
        price: service.base_price,
        quantity: 1,
        metadata: {
          category: service.category,
          specifications: service.specifications,
        },
      });

      // The button itself confirms the add, so no blocking dialog here.
      setAddedToCart(service.id);
      window.clearTimeout(confirmTimer.current);
      confirmTimer.current = window.setTimeout(() => setAddedToCart(null), 1600);
    } catch (err) {
      console.error('Add to cart error:', err);
      setError(err.response?.data?.error || err.message);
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
          eyebrow="Katalog layanan ARS"
          title="Jasa perakitan server & IT"
          description="Paket jasa perakitan dan instalasi server dengan tarif tetap. Hardware disediakan klien; ARS mengerjakan pemasangan dan konfigurasi."
          icon={Server}
        />

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {loading ? (
          <p className="border-y border-slate-200 py-8 font-mono text-xs text-slate-500">
            Memuat katalog layanan…
          </p>
        ) : services.length === 0 ? (
          <div className="rounded-[2px] border border-slate-200 bg-white p-5 sm:p-6">
            <p className="font-display text-base font-bold text-slate-900">
              Belum ada layanan tersedia
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Katalog sedang diperbarui. Hubungi ARS lewat WhatsApp untuk kebutuhan mendesak.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedServices).map(([category, categoryServices]) => (
              <div key={category}>
                <h2 className="mb-4 font-display text-xl font-bold text-slate-900">{category}</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {categoryServices.map((service) => (
                    <div
                      key={service.id}
                      className="flex flex-col rounded-[2px] border border-slate-200 bg-white transition-colors hover:border-slate-300"
                    >
                      <div className="p-5 sm:p-6">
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

                        <div className="mt-5 flex-1 border-t border-slate-100 pt-5">
                          <div className="flex items-end justify-between gap-3">
                            <div className="shrink-0">
                              <p className="font-mono text-[10px] text-slate-500">
                                Harga mulai dari
                              </p>
                              <p className="mt-0.5 font-mono text-2xl font-bold text-slate-900">
                                Rp {parseFloat(service.base_price).toLocaleString('id-ID')}
                              </p>
                            </div>
                            <button
                              onClick={() => handleAddToCart(service)}
                              disabled={addingToCart === service.id}
                              className="inline-grid place-items-center rounded-[4px] bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-wait"
                            >
                              {/* Reserves the widest label so the button never resizes
                                  mid-press (which shifted the price beside it). */}
                              <span
                                aria-hidden="true"
                                className="invisible col-start-1 row-start-1 flex items-center gap-2"
                              >
                                <Check size={16} />
                                Ditambahkan
                              </span>
                              <span className="col-start-1 row-start-1 flex items-center gap-2">
                                {addedToCart === service.id ? (
                                  <>
                                    <Check size={16} className="ars-confirm-pop" />
                                    Ditambahkan
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart size={16} />
                                    Tambah
                                  </>
                                )}
                              </span>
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