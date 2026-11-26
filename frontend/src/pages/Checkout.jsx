import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import EmptyState from '../components/common/EmptyState.jsx';
import { computeTotals, useStore } from '../context/StoreContext.jsx';

const initialForm = {
  recipientName: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  countryCode: 'US'
};

const validate = (form) => {
  const errors = {};
  if (!form.recipientName.trim()) errors.recipientName = 'Recipient name is required.';
  if (!form.line1.trim()) errors.line1 = 'Address line 1 is required.';
  if (!form.city.trim()) errors.city = 'City is required.';
  if (!form.postalCode.trim()) errors.postalCode = 'Postal code is required.';
  if (!/^[A-Za-z]{2}$/.test(form.countryCode.trim()))
    errors.countryCode = 'Use a 2-letter country code.';
  return errors;
};

export default function Checkout() {
  const { cart, placeOrder } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const totals = computeTotals(cart);

  if (cart.length === 0) {
    return (
      <EmptyState
        title="Nothing to check out"
        message="Your cart is empty. Add some books first."
        actionLabel="Browse books"
        to="/books"
      />
    );
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const order = placeOrder({
      recipientName: form.recipientName.trim(),
      line1: form.line1.trim(),
      line2: form.line2.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      countryCode: form.countryCode.trim().toUpperCase()
    });

    if (order) {
      navigate(`/order-confirmation/${order.id}`);
    }
  };

  const field = (name, label, opts = {}) => (
    <div className={`field ${errors[name] ? 'field--error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        value={form[name]}
        onChange={handleChange}
        maxLength={opts.maxLength}
        placeholder={opts.placeholder}
      />
      {errors[name] ? <span className="field__error">{errors[name]}</span> : null}
    </div>
  );

  return (
    <div className="checkout">
      <div className="page-head">
        <h1>Checkout</h1>
        <p className="muted">
          This is a simulated checkout. No payment is processed and no real order is
          sent to a server.
        </p>
      </div>

      <div className="checkout__layout">
        <form className="checkout__form" onSubmit={handleSubmit} noValidate>
          <h2>Shipping details</h2>
          {field('recipientName', 'Recipient name')}
          {field('line1', 'Address line 1')}
          {field('line2', 'Address line 2 (optional)')}
          <div className="field-row">
            {field('city', 'City')}
            {field('state', 'State')}
          </div>
          <div className="field-row">
            {field('postalCode', 'Postal code')}
            {field('countryCode', 'Country code', { maxLength: 2 })}
          </div>

          <div className="demo-note">
            <strong>Demo mode:</strong> clicking “Place demo order” only updates local
            state in your browser.
          </div>

          <button type="submit" className="btn btn--block">
            Place demo order
          </button>
        </form>

        <aside className="summary">
          <h2>Order summary</h2>
          <div className="summary__items">
            {cart.map((item) => (
              <div key={item.bookId} className="summary__item">
                <span>
                  {item.title} × {item.quantity}
                </span>
                <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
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
          <Link to="/cart" className="link">
            ← Edit cart
          </Link>
        </aside>
      </div>
    </div>
  );
}