import { Link, useParams } from 'react-router-dom';

import EmptyState from '../components/common/EmptyState.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function OrderDetail() {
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
    <div className="order-detail">
      <Link to="/orders" className="link back-link">
        ← Back to orders
      </Link>

      <div className="page-head">
        <h1>Order {order.orderNumber}</h1>
        <p className="muted">
          Placed {new Date(order.createdAt).toLocaleString()} ·{' '}
          <span className="badge">{order.status}</span> · Payment{' '}
          <span className="badge">{order.paymentStatus}</span>
        </p>
      </div>

      <div className="order-detail__layout">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>ISBN</th>
                <th>Qty</th>
                <th>Unit</th>
                <th className="align-right">Line total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.bookId}>
                  <td>{item.title}</td>
                  <td className="muted">{item.isbn}</td>
                  <td>{item.quantity}</td>
                  <td>${item.unitPrice.toFixed(2)}</td>
                  <td className="align-right">${item.lineTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="summary">
          <h2>Summary</h2>
          <div className="summary__row">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="summary__row">
            <span>Shipping</span>
            <span>
              {order.shipping === 0 ? 'Free' : `$${order.shipping.toFixed(2)}`}
            </span>
          </div>
          <div className="summary__row">
            <span>Tax</span>
            <span>${order.tax.toFixed(2)}</span>
          </div>
          <div className="summary__row summary__total">
            <span>Total</span>
            <span>${order.total.toFixed(2)}</span>
          </div>

          <h3 className="summary__subtitle">Shipping to</h3>
          <address className="summary__address">
            {order.shipping.recipientName}
            <br />
            {order.shipping.line1}
            {order.shipping.line2 ? (
              <>
                <br />
                {order.shipping.line2}
              </>
            ) : null}
            <br />
            {order.shipping.city}
            {order.shipping.state ? `, ${order.shipping.state}` : ''}{' '}
            {order.shipping.postalCode}
            <br />
            {order.shipping.countryCode}
          </address>
        </aside>
      </div>

      <p className="demo-note">
        Demo order — no payment was processed and no real shipment will occur.
      </p>
    </div>
  );
}