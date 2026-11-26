import { Link } from 'react-router-dom';

import EmptyState from '../components/common/EmptyState.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function OrderHistory() {
  const { orders, user } = useStore();

  if (!user) {
    return (
      <EmptyState
        title="Sign in to view orders"
        message="You need to be signed in to see your order history."
        actionLabel="Sign in"
        to="/login"
      />
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        message="Once you place a demo order, it will appear here."
        actionLabel="Start shopping"
        to="/books"
      />
    );
  }

  return (
    <div className="orders">
      <div className="page-head">
        <h1>Your Orders</h1>
        <p className="muted">{orders.length} order(s) placed in this demo session.</p>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Date</th>
              <th>Items</th>
              <th>Status</th>
              <th className="align-right">Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.orderNumber}</td>
                <td>{new Date(order.createdAt).toLocaleString()}</td>
                <td>
                  {order.itemCount} item(s)
                </td>
                <td>
                  <span className="badge">{order.status}</span>
                </td>
                <td className="align-right">${order.total.toFixed(2)}</td>
                <td>
                  <Link to={`/orders/${order.id}`} className="link">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}