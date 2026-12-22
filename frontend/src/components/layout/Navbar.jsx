import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAiChat } from '../../context/AiChatContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { open: chatOpen, toggleChat } = useAiChat();
  const navigate = useNavigate();

  useEffect(() => {
    if (!profileOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!event.target.closest('.sk-profile-menu')) {
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setProfileOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileOpen]);

  function closeMenu() {
    setMenuOpen(false);
    setProfileOpen(false);
  }

  async function handleLogout() {
    setProfileOpen(false);
    await logout();
    setMenuOpen(false);
    navigate('/');
  }

  function ProfileDropdown({ onNavigate }) {
    return (
      <div className="sk-profile-dropdown" role="menu">
        <div className="sk-profile-dropdown-head">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
        </div>
        <Link className="sk-profile-item" role="menuitem" to="/user/profile" onClick={onNavigate}>
          <i className="bi bi-person" aria-hidden="true" />
          My Account
        </Link>
        <Link className="sk-profile-item" role="menuitem" to="/user/orders" onClick={onNavigate}>
          <i className="bi bi-receipt" aria-hidden="true" />
          My Orders
        </Link>
        <Link className="sk-profile-item" role="menuitem" to="/user/cart" onClick={onNavigate}>
          <i className="bi bi-bag" aria-hidden="true" />
          Cart{itemCount > 0 ? ` (${itemCount})` : ''}
        </Link>
        {isAdmin ? (
          <Link className="sk-profile-item" role="menuitem" to="/admin" onClick={onNavigate}>
            <i className="bi bi-shield-lock" aria-hidden="true" />
            Control Panel
          </Link>
        ) : null}
        <button
          type="button"
          className="sk-profile-item sk-profile-item-danger"
          role="menuitem"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right" aria-hidden="true" />
          Logout
        </button>
      </div>
    );
  }

  return (
    <header className="sk-navbar">
      <div className="sk-header-inner">
        <Link className="sk-brand" to="/" onClick={closeMenu}>
          <span className="sk-brand-mark">Intellimart</span>
          <span className="sk-brand-tag">Seeds &amp; Protein Bars</span>
        </Link>

        <nav className="sk-nav-links" aria-label="Primary">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `sk-nav-link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sk-nav-actions">
          <button
            type="button"
            className={`sk-icon-btn sk-ai-btn${chatOpen ? ' is-active' : ''}`}
            aria-label={chatOpen ? 'Close AI assistant' : 'Open AI assistant'}
            aria-pressed={chatOpen}
            onClick={toggleChat}
          >
            <i className="bi bi-asterisk" aria-hidden="true" />
          </button>
          <Link className="sk-icon-btn" to="/user/cart" aria-label={`Cart, ${itemCount} items`}>
            <i className="bi bi-bag" aria-hidden="true" />
            {itemCount > 0 ? <span className="sk-cart-badge">{itemCount}</span> : null}
          </Link>

          {isAuthenticated ? (
            <div className="sk-profile-menu">
              <button
                type="button"
                className="sk-profile-trigger"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <i className="bi bi-person-circle" aria-hidden="true" />
                <span>{user.name}</span>
                <i className={`bi ${profileOpen ? 'bi-chevron-up' : 'bi-chevron-down'}`} aria-hidden="true" />
              </button>
              {profileOpen ? <ProfileDropdown onNavigate={() => setProfileOpen(false)} /> : null}
            </div>
          ) : (
            <>
              <Link className="sk-nav-btn sk-nav-btn-outline" to="/login">
                Login
              </Link>
              <Link className="sk-nav-btn sk-nav-btn-primary" to="/login?mode=register">
                Register
              </Link>
            </>
          )}
        </div>

        <div className="sk-nav-mobile-tools">
          <button
            type="button"
            className={`sk-icon-btn sk-ai-btn${chatOpen ? ' is-active' : ''}`}
            aria-label={chatOpen ? 'Close AI assistant' : 'Open AI assistant'}
            aria-pressed={chatOpen}
            onClick={() => {
              setMenuOpen(false);
              toggleChat();
            }}
          >
            <i className="bi bi-asterisk" aria-hidden="true" />
          </button>
          <Link className="sk-icon-btn" to="/user/cart" aria-label={`Cart, ${itemCount} items`} onClick={closeMenu}>
            <i className="bi bi-bag" aria-hidden="true" />
            {itemCount > 0 ? <span className="sk-cart-badge">{itemCount}</span> : null}
          </Link>
          {isAuthenticated ? (
            <div className="sk-profile-menu sk-profile-menu-mobile">
              <button
                type="button"
                className="sk-icon-btn"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <i className="bi bi-person-circle" aria-hidden="true" />
              </button>
              {profileOpen ? <ProfileDropdown onNavigate={closeMenu} /> : null}
            </div>
          ) : null}
          <button
            type="button"
            className="sk-nav-toggle"
            aria-controls="skMobileNav"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
            onClick={() => {
              setProfileOpen(false);
              setMenuOpen((open) => !open);
            }}
          >
            <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="sk-nav-mobile-panel" id="skMobileNav">
          <div className="sk-header-inner sk-nav-mobile-inner">
            <nav className="sk-nav-mobile-links" aria-label="Mobile">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `sk-nav-link${isActive ? ' is-active' : ''}`}
                  onClick={closeMenu}
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="sk-nav-mobile-actions">
              {isAuthenticated ? (
                <p className="sk-nav-mobile-user">Signed in as {user.name}</p>
              ) : (
                <>
                  <Link className="sk-nav-btn sk-nav-btn-outline" to="/login" onClick={closeMenu}>
                    Login
                  </Link>
                  <Link
                    className="sk-nav-btn sk-nav-btn-primary"
                    to="/login?mode=register"
                    onClick={closeMenu}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

export default Navbar;
