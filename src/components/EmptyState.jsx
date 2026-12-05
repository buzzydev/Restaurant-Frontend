export default function EmptyState({ icon = 'inbox', title, description, action }) {
  return (
    <section className="flex flex-col items-center justify-center text-center py-16 px-4 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant gap-4">
      <div className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
        <span className="material-symbols-outlined text-3xl" aria-hidden="true">
          {icon}
        </span>
      </div>
      <h2 className="font-headline text-headline-md text-light-on-surface">{title}</h2>
      {description && (
        <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">
          {description}
        </p>
      )}
      {action}
    </section>
  );
}
