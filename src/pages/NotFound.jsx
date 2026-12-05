import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 text-center">
      <div className="max-w-md w-full bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm p-8 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-3xl" aria-hidden="true">
            search_off
          </span>
        </div>
        <p className="font-mono text-mono-md text-light-primary">404</p>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Sahifa topilmadi
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko&apos;chirilgan.
        </p>
        <Link
          to="/"
          className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-warm-orange text-on-warm-orange font-label text-label-lg shadow-sm hover:bg-warm-orange-hover transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            home
          </span>
          <span>Menyuga qaytish</span>
        </Link>
      </div>
    </div>
  );
}
