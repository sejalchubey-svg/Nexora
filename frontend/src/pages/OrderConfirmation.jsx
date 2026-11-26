import { Link, useParams } from 'react-router-dom';

import EmptyState from '../components/common/EmptyState.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function OrderConfirmation() {
  const { id } = useParams();
  const { orders } = useStore();
  const order = orders.find((item) => item.id === id);

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message="We could not find that order in this session."
        actionLabel="View orders"
        to="/orders"
      />
    );
  }

  return (
    <div className="order-confirmation">
      <div className="confirmation-card">
        <span className="confirmation-card__icon">✓</span>
        <h1>Thank you for your order!</h1>
        <p className="muted">
          This was a simulated checkout. No payment was taken and no real order was
          placed.
        </p>

        <div className="confirmation-card__details">
          <div>
            <span className="muted">Order number</span>
            <strong>{order.orderNumber}</strong>
          </div>
          <div>
            <span className="muted">Total</span>
            <strong>${order.total.toFixed(2)}</strong>
          </div>
          <div>
            <span className="muted">Status</span>
            <strong className="badge">{order.status}</strong>
          </div>
        </div>

        <div className="confirmation-card__actions">
          <Link to={`/orders/${order.id}`} className="btn">
            View order details
          </Link>
          <Link to="/books" className="btn secondary">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}