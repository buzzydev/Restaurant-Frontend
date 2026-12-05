export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]';

  const variants = {
    primary:
      'px-6 py-3.5 rounded-md bg-warm-orange text-on-warm-orange shadow-sm hover:bg-warm-orange-hover focus-visible:ring-light-primary',
    secondary:
      'px-5 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface hover:bg-light-surface-container-low focus-visible:ring-light-primary',
    destructive:
      'px-6 py-3.5 rounded-md bg-light-surface-container-lowest border border-error text-error hover:bg-error-bg focus-visible:ring-error',
    'destructive-solid':
      'px-5 py-3 rounded-md bg-error text-on-error hover:opacity-90 focus-visible:ring-error',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
