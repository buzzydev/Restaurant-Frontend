import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../api/orders';
import { parseApiError } from '../utils/apiErrors';
import Layout from '../components/Layout';
import OrderCard from '../components/OrderCard';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { SkeletonList } from '../components/Skeleton';

const STATUS_TABS = [
  { value: '', label: 'Hammasi' },
  { value: 'yangi', label: 'Yangi' },
  { value: 'tayyorlanmoqda', label: 'Tayyorlanmoqda' },
  { value: 'bekor_qilindi', label: 'Bekor qilingan' },
];

export default function Orders() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getOrders({
        page,
        status: statusFilter || undefined,
      });
      const results = Array.isArray(data) ? data : data.results || [];
      setOrders(results);
      setTotalCount(Array.isArray(data) ? results.length : data.count || 0);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleTabChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  return (
    <Layout>
      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        <h1 className="font-headline text-headline-lg text-light-on-surface">Buyurtmalarim</h1>

        {/* Filtr tablari */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="Buyurtma holati filtrlari"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.value)}
                className={`shrink-0 px-4 py-2 rounded-full font-label text-label-lg cursor-pointer transition-colors duration-state-change ${
                  isActive
                    ? 'bg-charcoal text-light-on-secondary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Buyurtmalar ro'yxati */}
        {loading ? (
          <SkeletonList count={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchOrders} />
        ) : orders.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="Buyurtmalar topilmadi"
            description="Sizda hozircha bu bo'limda buyurtmalar mavjud emas."
            action={
              <Link
                to="/"
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-warm-orange text-on-warm-orange font-label text-label-lg hover:bg-warm-orange-hover transition-colors duration-state-change"
              >
                Menyuga o&apos;tish
              </Link>
            }
          />
        ) : (
          <>
            <section
              aria-label="Buyurtmalar ro'yxati"
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </section>
            <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
          </>
        )}
      </main>
    </Layout>
  );
}
