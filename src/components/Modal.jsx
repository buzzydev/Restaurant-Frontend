import { useEffect, useId } from 'react';

export default function Modal({ isOpen, onClose, title, maxWidth = 'max-w-md', children }) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} bg-light-surface-container-lowest rounded-lg p-6 flex flex-col gap-5 shadow-xl animate-surface-enter`}
      >
        {title && (
          <header className="flex items-center justify-between gap-2">
            <h2 id={titleId} className="font-headline text-title-lg text-light-on-surface">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-1.5 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                close
              </span>
            </button>
          </header>
        )}
        {children}
      </div>
    </div>
  );
}
