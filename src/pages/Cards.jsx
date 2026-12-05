import { useCallback, useEffect, useState } from 'react';
import { createCard, getCards, topupCard } from '../api/cards';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import { formatAmountInput, formatCardNumberInput } from '../utils/formatPrice';
import Layout from '../components/Layout';
import BankCard from '../components/BankCard';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Input from '../components/Input';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { SkeletonList } from '../components/Skeleton';

const QUICK_AMOUNTS = [50000, 100000, 200000];

export default function Cards() {
  const { showToast } = useToast();

  const [cards, setCards] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Karta qo'shish modali
  const [addOpen, setAddOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardError, setCardError] = useState('');
  const [adding, setAdding] = useState(false);

  // Hisobni to'ldirish modali
  const [topupCardItem, setTopupCardItem] = useState(null);
  const [topupAmount, setTopupAmount] = useState('100 000');
  const [topupError, setTopupError] = useState('');
  const [toppingUp, setToppingUp] = useState(false);

  const fetchCards = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getCards(page);
      const results = Array.isArray(data) ? data : data.results || [];
      setCards(results);
      setTotalCount(Array.isArray(data) ? results.length : data.count || 0);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  const handleAddCard = async (e) => {
    e.preventDefault();
    const digits = cardNumber.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(digits)) {
      setCardError("Karta raqami aynan 16 ta raqamdan iborat bo'lishi kerak.");
      return;
    }

    setAdding(true);
    setCardError('');
    try {
      await createCard(digits);
      showToast("Yangi karta qo'shildi.");
      setCardNumber('');
      setAddOpen(false);
      await fetchCards();
    } catch (err) {
      const parsed = parseApiError(err);
      setCardError(parsed.fieldErrors.number || parsed.message);
    } finally {
      setAdding(false);
    }
  };

  const handleTopup = async (e) => {
    e.preventDefault();
    if (!topupCardItem) return;

    const amountNum = Number(topupAmount.replace(/\s+/g, ''));
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setTopupError("Summa 0 dan katta bo'lishi kerak.");
      return;
    }

    setToppingUp(true);
    setTopupError('');
    try {
      await topupCard(topupCardItem.id, Math.round(amountNum));
      showToast("Karta hisobi to'ldirildi.");
      setTopupCardItem(null);
      await fetchCards();
    } catch (err) {
      const parsed = parseApiError(err);
      setTopupError(parsed.message);
    } finally {
      setToppingUp(false);
    }
  };

  return (
    <Layout>
      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-headline text-headline-lg text-light-on-surface">Kartalarim</h1>
          <Button
            onClick={() => {
              setCardError('');
              setAddOpen(true);
            }}
            className="px-5 py-3"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              add
            </span>
            <span>Yangi karta qo&apos;shish</span>
          </Button>
        </div>

        {loading ? (
          <SkeletonList count={2} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchCards} />
        ) : cards.length === 0 ? (
          <EmptyState
            icon="credit_card"
            title="Hali kartalar yo'q"
            description="Buyurtmalarni to'lash uchun bank kartangizni qo'shing."
            action={
              <Button onClick={() => setAddOpen(true)}>
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  add
                </span>
                <span>Karta qo&apos;shish</span>
              </Button>
            }
          />
        ) : (
          <>
            <section
              aria-label="Mening kartalarim"
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {cards.map((card, index) => (
                <BankCard
                  key={card.id}
                  card={card}
                  index={index}
                  onTopup={(selected) => {
                    setTopupError('');
                    setTopupAmount('100 000');
                    setTopupCardItem(selected);
                  }}
                />
              ))}
            </section>
            <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
          </>
        )}
      </main>

      {/* Hisobni to'ldirish modali */}
      <Modal
        isOpen={Boolean(topupCardItem)}
        onClose={() => setTopupCardItem(null)}
        title="Hisobni to'ldirish"
      >
        <form onSubmit={handleTopup} className="flex flex-col gap-5" noValidate>
          <Input
            label="Summa (so'm)"
            type="text"
            inputMode="numeric"
            value={topupAmount}
            onChange={(e) => {
              setTopupError('');
              setTopupAmount(formatAmountInput(e.target.value));
            }}
            error={topupError}
            className="font-mono text-mono-md"
          />

          <div className="grid grid-cols-3 gap-2">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTopupError('');
                  setTopupAmount(formatAmountInput(String(val)));
                }}
                className="px-3 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface hover:border-light-primary cursor-pointer tabular-nums"
              >
                {formatAmountInput(String(val))}
              </button>
            ))}
          </div>

          <Button type="submit" loading={toppingUp} className="w-full">
            <span>To&apos;ldirish</span>
          </Button>
        </form>
      </Modal>

      {/* Yangi karta qo'shish modali */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Yangi karta qo'shish"
      >
        <form onSubmit={handleAddCard} className="flex flex-col gap-5" noValidate>
          <Input
            label="Karta raqami"
            type="text"
            inputMode="numeric"
            value={cardNumber}
            onChange={(e) => {
              setCardError('');
              setCardNumber(formatCardNumberInput(e.target.value));
            }}
            placeholder="8600 0000 0000 0000"
            error={cardError}
            className="font-mono text-mono-md"
          />

          <Button type="submit" loading={adding} className="w-full">
            <span>Kartani saqlash</span>
          </Button>
        </form>
      </Modal>
    </Layout>
  );
}
