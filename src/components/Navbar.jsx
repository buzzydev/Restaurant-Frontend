import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const NAV_ITEMS = [
  { to: '/', label: 'Menyu', end: true },
  { to: '/cart', label: 'Savat' },
  { to: '/orders', label: 'Buyurtmalar' },
  { to: '/cards', label: 'Kartalar' },
  { to: '/profile', label: 'Profil' },
];

export default function Navbar() {
  const { isStaff } = useAuth();
  const { totalCount } = useCart();

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-md bg-warm-orange text-on-warm-orange flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              restaurant
            </span>
          </div>
          <span className="font-headline text-title-lg text-light-on-surface">Lazzat</span>
        </Link>

        <nav aria-label="Asosiy navigatsiya" className="hidden md:flex items-center gap-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive
                  ? 'px-4 py-2 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-lg inline-flex items-center gap-1.5'
                  : 'px-4 py-2 rounded-full text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low/50 font-label text-label-lg transition-colors duration-state-change inline-flex items-center gap-1.5'
              }
            >
              <span>{item.label}</span>
              {item.to === '/cart' && totalCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] leading-none rounded-full bg-warm-orange text-on-warm-orange font-label tabular-nums">
                  {totalCount}
                </span>
              )}
            </NavLink>
          ))}

          {isStaff && (
            <NavLink
              to="/admin/dishes"
              className="ml-1 px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        {isStaff && (
          <Link
            to="/admin/dishes"
            className="md:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>Admin</span>
          </Link>
        )}
      </div>
    </header>
  );
}
