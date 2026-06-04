import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const isAuthPage = ['/signin', '/signup'].includes(location.pathname);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-seal" aria-hidden="true">
              ★
            </span>
            <div>
              <span className="brand-title">Mauban Jobseeker Registration</span>
              <span className="brand-sub">Official · Secure · Accessible</span>
            </div>
          </Link>

          {user && (
            <nav className="header-nav" aria-label="Main navigation">
              <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>
                My Portal
              </Link>
              {!isAdmin && (
                <Link
                  to="/jobseeker-registration"
                  className={
                    location.pathname === '/jobseeker-registration' ? 'active' : ''
                  }
                >
                  Jobseeker registration
                </Link>
              )}
              {isAdmin && (
                <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>
                  Administration
                </Link>
              )}
              <button type="button" className="btn-text" onClick={logout}>
                Sign out
              </button>
            </nav>
          )}
        </div>
        <div className="header-accent" />
      </header>

      <main className={isAuthPage ? 'main-auth' : 'main-content'}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>
          This is an official government digital service. Unauthorized access is prohibited and may
          be prosecuted under applicable law.
        </p>
        <p className="footer-meta">© {new Date().getFullYear()} Government Services Portal</p>
      </footer>
    </div>
  );
}
