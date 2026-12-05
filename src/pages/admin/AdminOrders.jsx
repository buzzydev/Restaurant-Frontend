import { useCallback, useEffect, useState } from 'react';
import { getAdminOrders, updateAdminOrderStatus } from '../../api/admin';
import { useToast } from '../../context/ToastContext';
import { parseApiError } from '../../utils/apiErrors';
import { formatPrice } from '../../utils/formatPrice';
import { formatDateOnly } from '../../utils/formatDate';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import PaidBadge from '../../components/PaidBadge';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { SkeletonTableRows } from '../../components/Skeleton';

const STATUS_OPTIONS = [
  { value: 'yangi', label: 'Yangi' },
  { value: 'tayyorlanmoqda', label: 'Tayyorlanmoqda' },
  { value: 'bekor_qilindi', label: 'Bekor qilindi' },
];

export default function AdminOrders() {
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);

  const [statusFilter, setStatusFilter] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [debouncedEmail, setDebouncedEmail] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedEmail(emailInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [emailInput]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminOrders({
        page,
        status: statusFilter || undefined,
        email: debouncedEmail || undefined,
      });
      const results = Array.isArray(data) ? data : data.results || [];
      setOrders(results);
      setTotalCount(Array.isArray(data) ? results.length : data.count || 0);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, debouncedEmail]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const updated = await updateAdminOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((item) =>
          item.id === orderId ? { ...item, status: updated?.status || newStatus } : item
        )
      );
      showToast(`Buyurtma #${orderId} statusi yangilandi.`);
    } catch (err) {
      showToast(parseApiError(err).message, 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout>
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Buyurtmalar boshqaruvi
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Mijozlar buyurtmalarini kuzatish va statusini yangilash
        </p>
      </div>

      {/* Filtrlar */}
      <section aria-label="Buyurtmalarni filtrlash" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Status bo&apos;yicha
          </span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          >
            <option value="">Hammasi</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 lg:col-span-2">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Email bo&apos;yicha qidirish
          </span>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-xl pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Email bo'yicha qidirish..."
              className="w-full pl-11 pr-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </div>
        </label>
      </section>

      {error ? (
        <ErrorState message={error} onRetry={fetchOrders} />
      ) : !loading && orders.length === 0 ? (
        <EmptyState
          icon="receipt_long"
          title="Buyurtmalar topilmadi"
          description="Tanlangan filtrlar bo'yicha buyurtmalar mavjud emas."
        />
      ) : (
        <>
          <div className="w-full overflow-x-auto bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                  <th scope="col" className="px-4 py-3.5 font-label text-label-lg text-light-on-surface-variant">
                    #
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-lg text-light-on-surface-variant">
                    Foydalanuvchi
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-lg text-light-on-surface-variant">
                    Jami
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-lg text-light-on-surface-variant">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-lg text-light-on-surface-variant">
                    To&apos;lov
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-lg text-light-on-surface-variant">
                    Sana
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-lg text-light-on-surface-variant">
                    Statusni o&apos;zgartirish
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {loading ? (
                  <SkeletonTableRows rows={5} cols={7} />
                ) : (
                  orders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-light-surface-container-low/40 transition-colors duration-state-change"
                    >
                      <td className="px-4 py-4 font-mono text-body-md text-light-on-surface tabular-nums">
                        #{order.id}
                      </td>
                      <td className="px-4 py-4 font-body text-body-md text-light-on-surface">
                        {order.user_email || order.user}
                      </td>
                      <td className="px-4 py-4 font-title text-title-md text-light-on-surface tabular-nums">
                        {formatPrice(order.total_price)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-4">
                        <PaidBadge isPaid={order.is_paid} />
                      </td>
                      <td className="px-4 py-4 font-body text-body-md text-light-on-surface-variant tabular-nums">
                        {formatDateOnly(order.created_at)}
                      </td>
                      <td className="px-4 py-4">
                        <select
                          aria-label={`Buyurtma #${order.id} statusi`}
                          value={order.status}
                          disabled={
                            updatingId === order.id || order.status === 'bekor_qilindi'
                          }
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="px-3 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
        </>
      )}
    </AdminLayout>
  );
}
