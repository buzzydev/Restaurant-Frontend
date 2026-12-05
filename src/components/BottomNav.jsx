import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const TABS = [
  { to: '/', label: 'Menyu', icon: 'restaurant_menu', end: true },
  { to: '/cart', label: 'Savat', icon: 'shopping_bag' },
  { to: '/orders', label: 'Buyurtmalar', icon: 'receipt_long' },
  { to: '/cards', label: 'Kartalar', icon: 'credit_card' },
  { to: '/profile', label: 'Profil', icon: 'person' },
];

export default function BottomNav() {
  const { totalCount } = useCart();

  return (
    <nav
      aria-label="Mobil navigatsiya"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant h-16 px-2 grid grid-cols-5 items-center"
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-0.5 ${
              isActive
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className="material-symbols-outlined text-xl"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              {tab.to === '/cart' && totalCount > 0 && (
                <span className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-warm-orange text-on-warm-orange text-[10px] font-label font-semibold flex items-center justify-center tabular-nums">
                  {totalCount}
                </span>
              )}
              <span className="font-label text-label-sm">{tab.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
