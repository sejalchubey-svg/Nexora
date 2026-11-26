import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useStore } from '../context/StoreContext.jsx';
import { showToast } from '../utils/toast.js';

export default function Register() {
  const { register } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirm: ''
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'First name is required.';
    if (!form.lastName.trim()) next.lastName = 'Last name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = 'Enter a valid email address.';
    if (form.password.length < 8)
      next.password = 'Password must be at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    register(form.firstName.trim(), form.lastName.trim(), form.email.trim());
    showToast('Account created (demo).');
    navigate('/books', { replace: true });
  };

  const field = (name, label, opts = {}) => (
    <div className={`field ${errors[name] ? 'field--error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type={opts.type || 'text'}
        value={form[name]}
        onChange={(event) => {
          setForm({ ...form, [name]: event.target.value });
          setErrors({ ...errors, [name]: undefined });
        }}
        placeholder={opts.placeholder}
      />
      {errors[name] ? <span className="field__error">{errors[name]}</span> : null}
    </div>
  );

  return (
    <div className="auth">
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <h1>Create account</h1>
        <p className="muted">Demo mode — details are stored only in your browser.</p>

        <div className="field-row">
          {field('firstName', 'First name')}
          {field('lastName', 'Last name')}
        </div>
        {field('email', 'Email', { type: 'email', placeholder: 'you@example.com' })}
        {field('password', 'Password', { type: 'password' })}
        {field('confirm', 'Confirm password', { type: 'password' })}

        <button type="submit" className="btn btn--block">
          Register
        </button>

        <p className="muted auth__switch">
          Already have an account? <Link to="/login" className="link">Sign in</Link>
        </p>
      </form>
    </div>
  );
}