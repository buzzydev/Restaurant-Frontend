import Button from './Button';

export default function ErrorState({
  title = "Ma'lumotlarni yuklab bo'lmadi",
  message,
  onRetry,
}) {
  return (
    <section
      role="alert"
      className="flex flex-col items-center justify-center text-center py-12 px-4 bg-light-surface-container-lowest rounded-lg border border-error/20 gap-4"
    >
      <div className="w-14 h-14 rounded-full bg-error-bg text-error flex items-center justify-center">
        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
          error_outline
        </span>
      </div>
      <div className="flex flex-col gap-1 max-w-md">
        <h2 className="font-headline text-title-lg text-light-on-surface">{title}</h2>
        {message && (
          <p className="font-body text-body-md text-light-on-surface-variant">{message}</p>
        )}
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            refresh
          </span>
          <span>Qayta urinish</span>
        </Button>
      )}
    </section>
  );
}
