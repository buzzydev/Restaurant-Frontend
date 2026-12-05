export default function Pagination({ page, totalCount, pageSize = 10, onPageChange }) {
  const totalPages = Math.ceil((totalCount || 0) / pageSize);
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Sahifalash"
      className="flex items-center justify-between gap-4 pt-2"
    >
      <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
        Sahifa {page} / {totalPages} (jami {totalCount} ta)
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            chevron_left
          </span>
          <span>Oldingi</span>
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors duration-state-change"
        >
          <span>Keyingi</span>
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            chevron_right
          </span>
        </button>
      </div>
    </nav>
  );
}
