const STATUS_MAP = {
  yangi: {
    label: 'Yangi',
    className: 'bg-status-new-bg text-status-new-text',
  },
  tayyorlanmoqda: {
    label: 'Tayyorlanmoqda',
    className: 'bg-status-preparing-bg text-status-preparing-text',
  },
  bekor_qilindi: {
    label: 'Bekor qilindi',
    className: 'bg-status-cancelled-bg text-status-cancelled-text',
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || {
    label: status || "Noma'lum",
    className: 'bg-light-secondary-container text-light-on-secondary-container',
  };

  return (
    <span
      role="status"
      className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm ${config.className}`}
    >
      {config.label}
    </span>
  );
}
