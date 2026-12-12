import DishVisual from './DishVisual';
import { formatPrice } from '../utils/formatPrice';

export default function DishCard({ dish, categoryName, imageUrl = '', onAdd, onSelect }) {
  return (
    <article className="flex flex-col bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-state-change h-full">
      <button
        type="button"
        onClick={() => onSelect?.(dish)}
        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
        aria-label={`${dish.name} tafsilotlarini ko'rish`}
      >
        <DishVisual dish={dish} imageUrl={imageUrl} className="w-full h-44" />
      </button>

      <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
        <header>
          <button
            type="button"
            onClick={() => onSelect?.(dish)}
            className="text-left hover:text-light-primary transition-colors duration-state-change cursor-pointer"
          >
            <h2 className="font-headline text-title-lg text-light-on-surface">{dish.name}</h2>
          </button>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {categoryName || 'Milliy taom'}
          </p>
        </header>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-title text-title-md text-light-on-surface tabular-nums">
            {formatPrice(dish.price)}
          </span>
          <button
            type="button"
            onClick={() => onAdd(dish)}
            aria-label={`${dish.name} savatga qo'shish`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warm-orange text-on-warm-orange shadow-sm hover:bg-warm-orange-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 transition-all duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              add
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
