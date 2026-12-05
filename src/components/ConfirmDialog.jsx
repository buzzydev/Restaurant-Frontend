import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "O'chirish",
  cancelLabel = 'Bekor qilish',
  icon = 'delete_forever',
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-sm">
      <div className="flex flex-col gap-4 text-center">
        <div className="w-12 h-12 rounded-full bg-error-bg text-error mx-auto flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl" aria-hidden="true">
            {icon}
          </span>
        </div>
        <h2 className="font-headline text-title-lg text-light-on-surface">{title}</h2>
        {description && (
          <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>
        )}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={loading} className="py-3">
            {cancelLabel}
          </Button>
          <Button
            variant="destructive-solid"
            onClick={onConfirm}
            loading={loading}
            className="py-3"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
