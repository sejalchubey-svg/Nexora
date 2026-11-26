import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useStore } from '../context/StoreContext.jsx';
import { showToast } from '../utils/toast.js';

export default function Login() {
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const redirectTo = location.state?.from || '/books';

  const validate = () => {
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = 'Enter a valid email address.';
    if (form.password.length < 8)
      next.password = 'Password must be at least 8 characters.';
    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    login(form.email, form.password);
    showToast('Signed in (demo).');
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="auth">
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <h1>Sign in</h1>
        <p className="muted">
          Demo mode — use any valid email and an 8+ character password.
        </p>

        <div className={`field ${errors.email ? 'field--error' : ''}`}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => {
              setForm({ ...form, email: event.target.value });
              setErrors({ ...errors, email: undefined });
            }}
            placeholder="demo@nexora.test"
          />
          {errors.email ? <span className="field__error">{errors.email}</span> : null}
        </div>

        <div className={`field ${errors.password ? 'field--error' : ''}`}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={(event) => {
              setForm({ ...form, password: event.target.value });
              setErrors({ ...errors, password: undefined });
            }}
            placeholder="Password123!"
          />
          {errors.password ? (
            <span className="field__error">{errors.password}</span>
          ) : null}
        </div>

        <button type="submit" className="btn btn--block">
          Login
        </button>

        <p className="muted auth__switch">
          New here? <Link to="/register" className="link">Create an account</Link>
        </p>
      </form>
    </div>
  );
}