import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FiGrid, FiTarget, FiHeart, FiAward, FiSettings, FiUsers,
  FiShuffle, FiBarChart2, FiCheckCircle, FiDollarSign, FiX
} from 'react-icons/fi';

export default function Sidebar({ isOpen, onClose }) {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const userLinks = [
    { to: '/dashboard', icon: <FiGrid />, label: 'Dashboard' },
    { to: '/scores', icon: <FiTarget />, label: 'My Scores' },
    { to: '/draws', icon: <FiShuffle />, label: 'Draws' },
    { to: '/charities', icon: <FiHeart />, label: 'Charities' },
    { to: '/winners', icon: <FiAward />, label: 'Winners' },
    { to: '/profile', icon: <FiSettings />, label: 'Settings' },
  ];

  const adminLinks = [
    { to: '/admin', icon: <FiGrid />, label: 'Overview', end: true },
    { to: '/admin/users', icon: <FiUsers />, label: 'Users' },
    { to: '/admin/draws', icon: <FiShuffle />, label: 'Draws' },
    { to: '/admin/charities', icon: <FiHeart />, label: 'Charities' },
    { to: '/admin/winners', icon: <FiCheckCircle />, label: 'Winners' },
    { to: '/admin/reports', icon: <FiBarChart2 />, label: 'Reports' },
  ];

  const links = isAdminRoute ? adminLinks : userLinks;

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} id="app-sidebar">
        <button className="sidebar-close" onClick={onClose}><FiX /></button>
        
        <div className="sidebar-nav">
          <div className="sidebar-section">
            <p className="sidebar-section-title">
              {isAdminRoute ? 'Admin Panel' : 'Navigation'}
            </p>
            {links.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="link-icon">{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
          </div>

          {isAdminRoute && (
            <div className="sidebar-section">
              <p className="sidebar-section-title">Quick Links</p>
              <NavLink to="/dashboard" className="sidebar-link" onClick={onClose}>
                <span className="link-icon"><FiGrid /></span>
                User Dashboard
              </NavLink>
            </div>
          )}

          {!isAdminRoute && isAdmin && (
            <div className="sidebar-section">
              <p className="sidebar-section-title">Admin</p>
              <NavLink to="/admin" className="sidebar-link" onClick={onClose}>
                <span className="link-icon"><FiSettings /></span>
                Admin Panel
              </NavLink>
            </div>
          )}
        </div>

        <style>{`
          .sidebar-backdrop {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            z-index: calc(var(--z-sticky) - 1);
          }
          .sidebar-close {
            display: none;
            position: absolute;
            top: var(--space-4);
            right: var(--space-4);
            font-size: var(--font-size-xl);
            color: var(--color-text-muted);
            background: none;
            border: none;
            cursor: pointer;
          }
          @media (max-width: 768px) {
            .sidebar-backdrop { display: block; }
            .sidebar-close { display: block; }
          }
        `}</style>
      </aside>
    </>
  );
}
