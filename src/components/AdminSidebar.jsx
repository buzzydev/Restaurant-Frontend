import { Link, NavLink } from 'react-router-dom';

const ADMIN_LINKS = [
  { to: '/admin/dishes', label: 'Taomlar', icon: 'lunch_dining' },
  { to: '/admin/categories', label: 'Kategoriyalar', icon: 'category' },
  { to: '/admin/images', label: 'Rasmlar', icon: 'image' },
  { to: '/admin/orders', label: 'Buyurtmalar', icon: 'receipt_long' },
];

export default function AdminSidebar() {
  return (
    <>
      {/* Desktop chap yon panel (Sidebar) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant p-5 gap-6">
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-9 h-9 rounded-md bg-warm-orange text-on-warm-orange flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              restaurant
            </span>
          </div>
          <div>
            <span className="font-headline text-title-lg text-light-on-surface block">Lazzat</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Admin paneli
            </span>
          </div>
        </div>

        <nav aria-label="Admin navigatsiya" className="flex flex-col gap-1.5 flex-1">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? 'flex items-center gap-3 px-4 py-3 rounded-md bg-light-surface-container-low text-light-primary font-label text-label-lg'
                  : 'flex items-center gap-3 px-4 py-3 rounded-md text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low/50 font-label text-label-lg transition-colors duration-state-change'
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className="material-symbols-outlined text-xl"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="pt-4 border-t border-light-outline-variant">
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2.5 rounded-md text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low/50 font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Mijoz menyusi</span>
          </Link>
        </div>
      </aside>

      {/* Mobil yuqori sarlavha */}
      <header className="lg:hidden sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-warm-orange text-on-warm-orange flex items-center justify-center">
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              restaurant
            </span>
          </div>
          <span className="font-headline text-title-md text-light-on-surface">Lazzat Admin</span>
        </Link>

        <nav aria-label="Mobil admin navigatsiya" className="flex flex-wrap items-center gap-1.5">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? 'px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-primary font-label text-label-sm'
                  : 'px-3 py-1.5 rounded-full text-light-on-surface-variant font-label text-label-sm'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
    </>
  );
}
