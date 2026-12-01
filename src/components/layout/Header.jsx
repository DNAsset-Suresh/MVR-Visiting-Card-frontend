import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export function Header({ onMenuClick }) {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/contacts?search=${encodeURIComponent(q)}` : '/contacts');
  };

  const initials = (user?.name || user?.email || 'A')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>

        <span className="header-title-mobile">CardVault AI</span>

        <form className="header-search" onSubmit={handleSearch} role="search">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contacts by name, phone, email, company..."
            aria-label="Quick search contacts"
          />
        </form>
      </div>

      <div className="header-profile">
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <div className="avatar-circle" aria-hidden="true">
          {initials}
        </div>
        <div className="profile-meta">
          <span className="profile-name">{user?.name || 'Administrator'}</span>
          <span className="profile-role">{user?.role || 'admin'}</span>
        </div>
      </div>
    </header>
  );
}
