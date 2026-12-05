export default function PaidBadge({ isPaid }) {
  if (isPaid) {
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-success-bg text-on-success-bg font-label text-label-sm">
        To&apos;langan
      </span>
    );
  }

  return (
    <span className="font-label text-label-sm text-light-on-surface-variant">
      To&apos;lanmagan
    </span>
  );
}
