import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Plus, LogOut, Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/format';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link${isActive ? ' nav-link--active' : ''}`;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-mark" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon" aria-hidden="true">
            <Compass size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-title">MCE Lost &amp; Found</span>
            <span className="brand-subtitle">Malnad College of Engineering</span>
          </span>
        </Link>

        <nav className={`nav-links${menuOpen ? ' nav-links--open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Overview
          </NavLink>
          <NavLink to="/lost" className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Lost Items
          </NavLink>
          <NavLink to="/found" className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Found Items
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-reports" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              My Reports
            </NavLink>
          )}
        </nav>

        <div className="header-actions">
          <Link to="/report" className="btn btn--primary btn--sm" id="nav-report-btn">
            <Plus size={16} strokeWidth={2.4} />
            <span>Report Item</span>
          </Link>

          {isAuthenticated ? (
            <div className="user-pill-group">
              <Link
                to="/my-reports"
                className="user-chip"
                title={`Signed in as ${user.fullName}`}
                aria-label="My profile and reports"
              >
                <span className="user-avatar">{getInitials(user.fullName || user.username)}</span>
                <span className="user-name">{user.fullName?.split(' ')[0] || user.username}</span>
              </Link>
              <button
                type="button"
                className="icon-btn"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                id="nav-logout-btn"
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn--ghost btn--sm" id="nav-login-btn">
              <User size={16} />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}
