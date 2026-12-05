import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        removeToast(id);
      }, 3500);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Bildirishnomalar (Toast) */}
      <div
        aria-live="polite"
        className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto pointer-events-none"
      >
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isInfo = toast.type === 'info';
          const colorClasses = isError
            ? 'bg-error-bg text-on-error-bg border border-error/20'
            : isInfo
              ? 'bg-status-new-bg text-status-new-text border border-status-new-text/20'
              : 'bg-success-bg text-on-success-bg border border-success/20';
          const icon = isError ? 'error' : isInfo ? 'info' : 'check_circle';

          return (
            <div
              key={toast.id}
              role={isError ? 'alert' : 'status'}
              className={`pointer-events-auto animate-surface-enter flex items-center justify-between gap-3 px-4 py-3 rounded-md shadow-md font-label text-label-lg ${colorClasses}`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-lg shrink-0" aria-hidden="true">
                  {icon}
                </span>
                <span className="break-words">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Yopish"
                className="p-0.5 rounded-full opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast faqat ToastProvider ichida ishlatilishi kerak");
  }
  return ctx;
}
