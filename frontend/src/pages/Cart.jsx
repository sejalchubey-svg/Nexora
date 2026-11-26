import { Link, useNavigate } from 'react-router-dom';

import BookCover from '../components/books/BookCover.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { computeTotals, useStore } from '../context/StoreContext.jsx';
import { getBookById } from '../data/mockData.js';

export default function Cart() {
  const { cart, user, updateQuantity, removeFromCart } = useStore();
  const navigate = useNavigate();
  const totals = computeTotals(cart);

  if (cart.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        message="Browse the catalog and add a few books to get started."
        actionLabel="Browse books"
        to="/books"
      />
    );
  }

  const goToCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="cart">
      <div className="page-head">
        <h1>Your Cart</h1>
        <p className="muted">{totals.itemCount} item(s)</p>
      </div>

      <div className="cart__layout">
        <div className="cart__items">
          {cart.map((item) => {
            const book = getBookById(item.bookId);
            return (
              <div key={item.bookId} className="cart-item">
                <Link to={`/books/${item.bookId}`} className="cart-item__cover">
                  {book ? <BookCover book={book} /> : null}
                </Link>
                <div className="cart-item__info">
                  <Link to={`/books/${item.bookId}`} className="cart-item__title">
                    {item.title}
                  </Link>
                  <span className="muted">${item.unitPrice.toFixed(2)} each</span>
                </div>
                <div className="cart-item__qty">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={item.quantity}
                    onChange={(event) =>
                      updateQuantity(item.bookId, event.target.value)
                    }
                    aria-label={`Quantity for ${item.title}`}
                  />
                </div>
                <div className="cart-item__line">
                  ${(item.unitPrice * item.quantity).toFixed(2)}
                </div>
                <button
                  type="button"
                  className="btn danger small"
                  onClick={() => removeFromCart(item.bookId)}
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>

        <aside className="summary">
          <h2>Order summary</h2>
          <div className="summary__row">
            <span>Subtotal</span>
            <span>${totals.subtotal.toFixed(2)}</span>
          </div>
          <div className="summary__row">
            <span>Shipping</span>
            <span>{totals.shipping === 0 ? 'Free' : `$${totals.shipping.toFixed(2)}`}</span>
          </div>
          <div className="summary__row">
            <span>Tax</span>
            <span>${totals.tax.toFixed(2)}</span>
          </div>
          <div className="summary__row summary__total">
            <span>Total</span>
            <span>${totals.total.toFixed(2)}</span>
          </div>
          <button type="button" className="btn btn--block" onClick={goToCheckout}>
            Proceed to checkout
          </button>
          <Link to="/books" className="btn secondary btn--block">
            Continue shopping
          </Link>
          <p className="summary__note">
            Demo checkout — no real payment is taken.
          </p>
        </aside>
      </div>
    </div>
  );
}