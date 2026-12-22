import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const links = [
  { to: '/admin', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/admin/orders', label: 'Orders', icon: 'bi-receipt' },
  { to: '/admin/customers', label: 'Customers', icon: 'bi-people' },
  { to: '/admin/products', label: 'Products', icon: 'bi-box-seam' },
  { to: '/admin/categories', label: 'Categories', icon: 'bi-tags' },
];

const MOBILE_NAV_QUERY = '(max-width: 767.98px)';

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [isMobileNav, setIsMobileNav] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(MOBILE_NAV_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(MOBILE_NAV_QUERY);
    function onChange() {
      setIsMobileNav(media.matches);
      if (!media.matches) setNavOpen(false);
    }
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!navOpen) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape') setNavOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [navOpen]);

  function closeNav() {
    setNavOpen(false);
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="admin-shell">
      {navOpen && (
        <button
          type="button"
          className="admin-nav-backdrop"
          aria-label="Close navigation"
          onClick={closeNav}
        />
      )}

      <aside
        id="admin-sidebar"
        className={`admin-sidebar${navOpen ? ' is-open' : ''}`}
        aria-hidden={isMobileNav && !navOpen ? true : undefined}
      >
        <div className="admin-brand">
          <div className="admin-brand-copy">
            <strong>Intellimart</strong>
            <span>Admin Control Panel</span>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            aria-label="Close navigation"
            onClick={closeNav}
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={closeNav}>
              <i className={`bi ${link.icon}`} aria-hidden="true" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link className="admin-storefront-link" to="/" onClick={closeNav}>
            <i className="bi bi-shop" aria-hidden="true" />
            View Storefront
          </Link>
          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-lead">
            <button
              type="button"
              className="admin-menu-toggle"
              aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={navOpen}
              aria-controls="admin-sidebar"
              onClick={() => setNavOpen((open) => !open)}
            >
              <i className={`bi ${navOpen ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
            </button>
            <div>
              <strong>Catalogue management</strong>
              <div className="small text-muted">Seeds &amp; Protein Bars</div>
            </div>
          </div>
          <div className="admin-topbar-user small">
            <i className="bi bi-shield-lock me-1" aria-hidden="true" />
            {user?.name} · {user?.email}
          </div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
