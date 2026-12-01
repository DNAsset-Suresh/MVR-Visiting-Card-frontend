import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  LayoutGrid,
  Upload,
  Users,
  History,
  Settings,
  LogOut,
  CreditCard,
  Globe,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload Cards', icon: Upload },
  { to: '/contacts', label: 'Contacts', icon: Users },
  { to: '/card-view', label: 'Card View', icon: LayoutGrid },
  { to: '/history', label: 'Processing History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ open, onClose, onLogout }) {
  return (
    <>
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <Link to="/" className="sidebar-brand" onClick={onClose} style={{ textDecoration: 'none' }}>
          <span className="sidebar-brand-icon">
            <CreditCard size={18} />
          </span>
          <span>CardVault AI</span>
        </Link>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="nav-link" onClick={onClose}>
            <Globe size={18} />
            <span>Landing Page</span>
          </Link>
          <button type="button" className="nav-link" onClick={onLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
