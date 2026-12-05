import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PaidBadge from './PaidBadge';
import { formatPrice } from '../utils/formatPrice';
import { formatDateTime } from '../utils/formatDate';

export default function OrderCard({ order }) {
  return (
    <Link
      to={`/orders/${order.id}`}
      className="flex flex-col gap-3 p-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant shadow-sm hover:border-light-primary transition-colors duration-state-change"
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-headline text-title-lg text-light-on-surface tabular-nums">
          #{order.id}
        </h2>
        <StatusBadge status={order.status} />
      </header>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {formatDateTime(order.created_at)}
      </p>
      <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
        <span className="font-title text-title-md text-light-on-surface tabular-nums">
          {formatPrice(order.total_price)}
        </span>
        <PaidBadge isPaid={order.is_paid} />
      </div>
    </Link>
  );
}
