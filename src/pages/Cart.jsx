import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder } from '../api/orders';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { parseApiError } from '../utils/apiErrors';
import { formatPrice } from '../utils/formatPrice';
import Layout from '../components/Layout';
import DishVisual from '../components/DishVisual';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';

export default function Cart() {
  const { items, totalPrice, updateQuantity, removeItem, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    try {
      const payload = items.map((item) => ({
        dish: item.dish,
        quantity: item.quantity,
      }));
      const order = await createOrder(payload);
      clearCart();
      showToast(`Buyurtma #${order.id} yaratildi!`);
      navigate(`/orders/${order.id}`);
    } catch (err) {
      const parsed = parseApiError(err);
      showToast(parsed.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-headline text-headline-lg text-light-on-surface">Savat</h1>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="font-label text-label-lg text-error hover:underline cursor-pointer"
            >
              Savatni tozalash
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon="shopping_bag"
            title="Savatingiz bo'sh"
            description="Mazali taomlardan tanlab, savatingizni to'ldiring"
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Taomlar ro'yxati */}
            <section aria-label="Tanlangan taomlar" className="lg:col-span-2 flex flex-col gap-4">
              {items.map((item) => (
                <article
                  key={item.dish}
                  className="flex items-center gap-4 p-4 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm"
                >
                  <DishVisual
                    dish={{ id: item.dish, name: item.name }}
                    imageUrl={item.imageUrl}
                    className="w-20 h-20 rounded-md shrink-0"
                    emojiSize="text-3xl"
                  />

                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <h2 className="font-headline text-title-md text-light-on-surface truncate">
                      {item.name}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {formatPrice(item.price)}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.dish, item.quantity - 1)}
                        aria-label="Kamaytirish"
                        className="w-8 h-8 rounded-full border border-light-outline flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                          remove
                        </span>
                      </button>
                      <span className="w-6 text-center font-label text-label-lg tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.dish, item.quantity + 1)}
                        aria-label="Ko'paytirish"
                        className="w-8 h-8 rounded-full border border-light-outline flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                          add
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.dish)}
                    aria-label="O'chirish"
                    className="p-2 rounded-full text-light-on-surface-variant hover:text-error hover:bg-error-bg transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </article>
              ))}
            </section>

            {/* Buyurtma xulosasi */}
            <aside className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm p-6 flex flex-col gap-5">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Buyurtma xulosasi
              </h2>
              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-title text-title-md text-light-on-surface">Jami:</span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <Button onClick={handleCheckout} loading={submitting} className="w-full py-4">
                <span>Buyurtma berish</span>
              </Button>
            </aside>
          </div>
        )}
      </main>
    </Layout>
  );
}
