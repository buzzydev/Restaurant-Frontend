import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cancelOrder, getOrderDetail, payOrder } from '../api/orders';
import { getAllCards } from '../api/cards';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import { formatPrice } from '../utils/formatPrice';
import { formatDateTime } from '../utils/formatDate';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';
import BottomSheet from '../components/BottomSheet';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorState from '../components/ErrorState';

export default function OrderDetail() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [paySheetOpen, setPaySheetOpen] = useState(false);
  const [cards, setCards] = useState([]);
  const [cardsLoading, setCardsLoading] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [paying, setPaying] = useState(false);

  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getOrderDetail(id);
      setOrder(data);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const openPaySheet = async () => {
    setPaySheetOpen(true);
    setCardsLoading(true);
    try {
      const list = await getAllCards();
      setCards(list);
      if (list.length > 0) {
        setSelectedCardId(list[0].id);
      }
    } catch (err) {
      showToast(parseApiError(err).message, 'error');
    } finally {
      setCardsLoading(false);
    }
  };

  const selectedCard = cards.find((c) => c.id === selectedCardId) || null;
  const insufficientBalance =
    selectedCard && order ? selectedCard.balance < order.total_price : false;

  const handlePay = async () => {
    if (!selectedCard || insufficientBalance || paying) return;

    setPaying(true);
    try {
      const res = await payOrder(order.id, selectedCard.id);
      showToast(res?.message || "To'lov bajarildi.");
      setPaySheetOpen(false);
      await fetchOrder();
    } catch (err) {
      showToast(parseApiError(err).message, 'error');
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    if (!order || cancelling) return;

    setCancelling(true);
    try {
      const res = await cancelOrder(order.id);
      showToast(res?.message || 'Buyurtma bekor qilindi.');
      setCancelDialogOpen(false);
      await fetchOrder();
    } catch (err) {
      showToast(parseApiError(err).message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  const canPayOrCancel = order && order.status === 'yangi' && !order.is_paid;

  return (
    <Layout>
      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Orqaga</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-6 animate-pulse flex flex-col gap-4">
            <div className="h-7 w-44 rounded bg-light-secondary-container" />
            <div className="h-4 w-56 rounded bg-light-secondary-container" />
            <div className="h-24 w-full rounded bg-light-secondary-container" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={fetchOrder} />
        ) : (
          order && (
            <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm p-6 flex flex-col gap-5">
              <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    Buyurtma #{order.id}
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {formatDateTime(order.created_at)} ·{' '}
                    {order.is_paid ? "To'langan" : "To'lanmagan"}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </header>

              {/* Buyurtma tarkibi */}
              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Buyurtma tarkibi
                </h2>
                <ul className="divide-y divide-light-outline-variant">
                  {(order.items || []).map((item) => (
                    <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                      <span className="font-body text-body-lg text-light-on-surface">
                        {item.dish_name || `Taom #${item.dish}`} × {item.quantity}
                      </span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Jami */}
              <div className="flex items-center justify-between pt-4 border-t border-light-outline-variant">
                <span className="font-title text-title-lg text-light-on-surface">Jami</span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {formatPrice(order.total_price)}
                </span>
              </div>

              {/* Amallar (faqat yangi va to'lanmagan buyurtma uchun) */}
              {canPayOrCancel && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Button onClick={openPaySheet} className="w-full">
                    <span>To&apos;lash</span>
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setCancelDialogOpen(true)}
                    className="w-full"
                  >
                    <span>Bekor qilish</span>
                  </Button>
                </div>
              )}
            </section>
          )
        )}
      </main>

      {/* Karta tanlash va to'lash Bottom Sheet */}
      <BottomSheet
        isOpen={paySheetOpen}
        onClose={() => setPaySheetOpen(false)}
        title="Kartani tanlang"
      >
        {cardsLoading ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-4">
            Kartalar yuklanmoqda...
          </p>
        ) : cards.length === 0 ? (
          <div className="flex flex-col gap-4 py-2 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              To&apos;lash uchun avval karta qo&apos;shing.
            </p>
            <Link
              to="/cards"
              className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-md bg-warm-orange text-on-warm-orange font-label text-label-lg hover:bg-warm-orange-hover"
            >
              Kartalarimga o&apos;tish
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              {cards.map((card) => {
                const isSelected = card.id === selectedCardId;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSelectedCardId(card.id)}
                    className={`flex items-center justify-between p-4 rounded-md text-left cursor-pointer transition-colors duration-state-change ${
                      isSelected
                        ? 'border-2 border-light-primary bg-light-surface-container-low/50'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-outline'
                    }`}
                  >
                    <div>
                      <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                        {card.masked_number}
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                        Balans: {formatPrice(card.balance)}
                      </p>
                    </div>
                    {isSelected && (
                      <span
                        className="material-symbols-outlined text-light-primary text-xl"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {insufficientBalance && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 rounded-md bg-error-bg text-on-error-bg font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  error
                </span>
                <span>Mablag&apos; yetarli emas</span>
              </div>
            )}

            <Button
              onClick={handlePay}
              loading={paying}
              disabled={!selectedCard || insufficientBalance}
              className="w-full"
            >
              <span>{formatPrice(order?.total_price)} to&apos;lash</span>
            </Button>
          </>
        )}
      </BottomSheet>

      {/* Bekor qilishni tasdiqlash */}
      <ConfirmDialog
        isOpen={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        icon="cancel"
        title="Buyurtmani bekor qilasizmi?"
        description="Bekor qilingan buyurtmani qayta tiklab bo'lmaydi."
        confirmLabel="Bekor qilish"
        cancelLabel="Orqaga"
      />
    </Layout>
  );
}
