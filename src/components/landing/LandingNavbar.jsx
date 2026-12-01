import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'faq', label: 'FAQ' },
];

export function LandingNavbar({ activeSection, onNavigateSection }) {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id) => {
    setMobileOpen(false);
    onNavigateSection?.(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="landing-nav-wrap">
      <nav className="landing-nav" aria-label="Primary landing navigation">
        <Link to="/" className="landing-logo" onClick={() => handleLinkClick('home')}>
          <span className="sidebar-brand-icon">
            <CreditCard size={18} />
          </span>
          <span>CardVault AI</span>
        </Link>

        <div className="landing-nav-links">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`landing-nav-link ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => handleLinkClick(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="landing-nav-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm hide-mobile">
              Open Dashboard
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm hide-mobile">
              Admin Sign In
            </Link>
          )}

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle mobile navigation"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-nav-drawer">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`landing-nav-link ${activeSection === item.id ? 'active' : ''}`}
              style={{ textAlign: 'left' }}
              onClick={() => handleLinkClick(item.id)}
            >
              {item.label}
            </button>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>
              Open Dashboard
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>
              Admin Sign In
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
