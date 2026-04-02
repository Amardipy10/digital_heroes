import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import { FiMenu, FiX, FiUser, FiLogOut, FiSettings, FiGrid } from 'react-icons/fi';
import { getInitials } from '../../utils/formatters';

export default function Navbar() {
  const { isAuthenticated, isAdmin, profile, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">⛳</span>
          <span className="brand-text">GolfCharity</span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/charities" className={`nav-link ${isActive('/charities') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Charities</Link>
          <Link to="/draws" className={`nav-link ${isActive('/draws') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Draws</Link>
          <Link to="/winners" className={`nav-link ${isActive('/winners') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Winners</Link>
          
          {!isAuthenticated ? (
            <div className="nav-actions">
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/subscribe" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Subscribe</Link>
            </div>
          ) : (
            <div className="nav-actions mobile-only">
              <Link to="/dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              {isAdmin && <Link to="/admin" className="nav-link" onClick={() => setMenuOpen(false)}>Admin</Link>}
              <button className="nav-link" onClick={() => { handleSignOut(); setMenuOpen(false); }}>Sign Out</button>
            </div>
          )}
        </div>

        <div className="navbar-right">
          {isAuthenticated ? (
            <div className="profile-dropdown">
              <button className="profile-btn" onClick={() => setProfileOpen(!profileOpen)} id="profile-menu-btn">
                <div className="avatar">
                  {getInitials(profile?.full_name)}
                </div>
              </button>
              {profileOpen && (
                <>
                  <div className="dropdown-overlay" onClick={() => setProfileOpen(false)} />
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <p className="dropdown-name">{profile?.full_name}</p>
                      <p className="dropdown-email">{profile?.email}</p>
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/dashboard" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      <FiGrid /> Dashboard
                    </Link>
                    <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      <FiSettings /> Settings
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                        <FiUser /> Admin Panel
                      </Link>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item danger" onClick={() => { handleSignOut(); setProfileOpen(false); }}>
                      <FiLogOut /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="nav-auth-btns desktop-only">
              <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
              <Link to="/subscribe" className="btn btn-primary btn-sm">Subscribe</Link>
            </div>
          )}
          <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)} id="mobile-menu-toggle">
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: var(--navbar-height);
          background: rgba(10, 10, 20, 0.85);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--color-border);
          z-index: var(--z-sticky);
        }
        .navbar-inner {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-8);
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--font-size-xl);
          font-weight: 800;
          color: var(--color-text);
          text-decoration: none;
          flex-shrink: 0;
        }
        .brand-icon {
          font-size: var(--font-size-2xl);
        }
        .brand-text {
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .navbar-links {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          flex: 1;
          justify-content: center;
        }
        .nav-link {
          padding: var(--space-2) var(--space-4);
          color: var(--color-text-secondary);
          font-size: var(--font-size-sm);
          font-weight: 500;
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
          cursor: pointer;
          text-decoration: none;
          background: none;
          border: none;
          font-family: var(--font-family);
        }
        .nav-link:hover { color: var(--color-text); background: rgba(255,255,255,0.05); }
        .nav-link.active { color: var(--color-primary-light); background: rgba(108,99,255,0.1); }
        .navbar-right { display: flex; align-items: center; gap: var(--space-3); flex-shrink: 0; }
        .nav-auth-btns { display: flex; gap: var(--space-2); }
        .nav-actions { display: flex; gap: var(--space-2); }
        .profile-dropdown { position: relative; }
        .profile-btn {
          background: none; border: none; cursor: pointer; padding: 0;
        }
        .avatar {
          width: 38px; height: 38px; border-radius: var(--radius-full);
          background: var(--gradient-primary);
          display: flex; align-items: center; justify-content: center;
          font-size: var(--font-size-sm); font-weight: 700; color: white;
          transition: all var(--transition-fast);
        }
        .avatar:hover { transform: scale(1.05); box-shadow: var(--shadow-glow-primary); }
        .dropdown-overlay {
          position: fixed; inset: 0; z-index: 1;
        }
        .dropdown-menu {
          position: absolute; top: calc(100% + 8px); right: 0;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg); min-width: 220px;
          box-shadow: var(--shadow-xl); z-index: 2;
          animation: fadeInDown 0.2s ease;
          overflow: hidden;
        }
        .dropdown-header { padding: var(--space-4); }
        .dropdown-name { font-weight: 600; font-size: var(--font-size-sm); }
        .dropdown-email { font-size: var(--font-size-xs); color: var(--color-text-muted); margin-top: 2px; }
        .dropdown-divider { height: 1px; background: var(--color-border); }
        .dropdown-item {
          display: flex; align-items: center; gap: var(--space-3);
          padding: var(--space-3) var(--space-4);
          font-size: var(--font-size-sm); color: var(--color-text-secondary);
          transition: all var(--transition-fast);
          cursor: pointer; text-decoration: none; border: none; background: none;
          width: 100%; font-family: var(--font-family);
        }
        .dropdown-item:hover { background: rgba(255,255,255,0.05); color: var(--color-text); }
        .dropdown-item.danger { color: var(--color-accent); }
        .dropdown-item.danger:hover { background: rgba(255,107,107,0.1); }
        .mobile-menu-btn {
          display: none; font-size: var(--font-size-xl); color: var(--color-text);
          background: none; border: none; cursor: pointer; padding: var(--space-2);
        }
        .mobile-only { display: none; }
        @media (max-width: 768px) {
          .navbar-links {
            position: fixed; top: var(--navbar-height); left: 0; right: 0; bottom: 0;
            flex-direction: column; background: var(--color-bg-secondary);
            padding: var(--space-6); gap: var(--space-2);
            transform: translateX(-100%); transition: transform var(--transition-base);
            justify-content: flex-start; align-items: stretch;
          }
          .navbar-links.open { transform: translateX(0); }
          .mobile-menu-btn { display: block; }
          .desktop-only { display: none; }
          .mobile-only { display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-4); }
          .nav-link { padding: var(--space-3) var(--space-4); font-size: var(--font-size-base); }
        }
      `}</style>
    </nav>
  );
}
