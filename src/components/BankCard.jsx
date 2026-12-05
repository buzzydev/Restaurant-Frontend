import Button from './Button';
import { formatPrice } from '../utils/formatPrice';

function detectCardBrand(number = '') {
  if (number.startsWith('9860')) return 'HUMO';
  if (number.startsWith('8600') || number.startsWith('5614')) return 'UZCARD';
  if (number.startsWith('4')) return 'VISA';
  if (number.startsWith('5')) return 'MASTERCARD';
  return 'KARTA';
}

export default function BankCard({ card, index = 0, onTopup }) {
  const isDark = index % 2 === 0;
  const brand = detectCardBrand(card.number);

  return (
    <article className="flex flex-col gap-4">
      <div
        className={`rounded-lg p-6 shadow-md flex flex-col justify-between min-h-[180px] ${
          isDark
            ? 'bg-charcoal text-light-on-secondary'
            : 'bg-light-primary text-light-on-primary'
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`font-headline text-title-md ${isDark ? 'text-warm-orange' : ''}`}
          >
            {brand}
          </span>
          <span className="material-symbols-outlined text-2xl opacity-80" aria-hidden="true">
            contactless
          </span>
        </div>

        <p className="font-mono text-mono-md tracking-wider tabular-nums">
          {card.masked_number}
        </p>

        <div className="flex items-end justify-between">
          <div>
            <p className="font-label text-label-sm opacity-75">Balans</p>
            <p className="font-headline text-headline-md tabular-nums">
              {formatPrice(card.balance)}
            </p>
          </div>
          <span className="font-label text-label-sm opacity-75 tabular-nums">
            ID #{card.id}
          </span>
        </div>
      </div>

      <Button variant="secondary" onClick={() => onTopup(card)} className="w-full">
        <span className="material-symbols-outlined text-lg" aria-hidden="true">
          account_balance_wallet
        </span>
        <span>Hisobni to&apos;ldirish</span>
      </Button>
    </article>
  );
}
