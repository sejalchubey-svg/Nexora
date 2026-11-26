import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useStore } from '../../context/StoreContext.jsx';
import { computeTotals } from '../../context/StoreContext.jsx';
import { showToast } from '../../utils/toast.js';
import Toaster from '../common/Toaster.jsx';

const navLinkClass = ({ isActive }) => (isActive ? 'nav__link active' : 'nav__link');

export default function Layout() {
  const { user, cart, logout } = useStore();
  const navigate = useNavigate();
  const { itemCount } = computeTotals(cart);

  const handleLogout = () => {
    logout();
    showToast('Signed out.');
    navigate('/');
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            Nexora
          </Link>
          <nav className="nav">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/books" className={navLinkClass}>
              Books
            </NavLink>
            <NavLink to="/cart" className={navLinkClass}>
              Cart
              {itemCount > 0 ? <span className="nav__badge">{itemCount}</span> : null}
            </NavLink>
            {user ? (
              <NavLink to="/orders" className={navLinkClass}>
                Orders
              </NavLink>
            ) : null}
          </nav>
          <div className="auth-area">
            {user ? (
              <>
                <span className="auth-area__user">Hi, {user.firstName}</span>
                <button type="button" className="btn secondary small" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn secondary small">
                  Login
                </Link>
                <Link to="/register" className="btn small">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Nexora — College Mini Project (React demo with mock data)</span>
          <span className="muted">Demo only · no real payments or orders</span>
        </div>
      </footer>

      <Toaster />
    </div>
  );
}