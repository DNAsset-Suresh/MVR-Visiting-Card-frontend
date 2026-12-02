import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarPlus,
  CreditCard,
  Search,
  Upload,
  Users,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { dashboardApi } from '../api/endpoints';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';

const HIDDEN_ACTIVITY_ACTIONS = new Set([
  'AUTH_LOGIN',
  'AUTH_PASSWORD_RESET_REQUESTED',
  'AUTH_PASSWORD_RESET_COMPLETED',
  'GEMINI_PROCESSING_STARTED',
]);

const ACTIVITY_LABELS = {
  IMAGE_UPLOADED: 'Uploaded',
  GEMINI_EXTRACTION_COMPLETED: 'Extracted',
  EXTRACTION_FAILED: 'Failed',
  CONTACT_APPROVED: 'Approved',
  CONTACT_DRAFT_SAVED: 'Draft Saved',
  CONTACT_UPDATED: 'Updated',
  CONTACT_DELETED: 'Deleted',
  CONTACT_RESTORED: 'Restored',
  CARD_DELETED: 'Removed',
  EXPORT_GENERATED: 'Exported',
};

function cleanActivityDescription(description = '') {
  return String(description)
    .replace(/\bGemini extracted contact data\b/i, 'Extracted contact details')
    .replace(/\bGemini extraction failed\b/i, 'Extraction failed')
    .replace(/\bwith Gemini\b/gi, '')
    .replace(/\s*\((?:Extraction Completed|Needs Review)\)/gi, '')
    .replace(/\s*for (?:visiting )?card\s+[a-f0-9]{16,24}/gi, '')
    .replace(/\s+visiting card\s+[a-f0-9]{16,24}/gi, ' visiting card')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentContacts, setRecentContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickSearch, setQuickSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [statsRes, contactsRes] = await Promise.all([
          dashboardApi.getStats(),
          dashboardApi.getRecentContacts(6),
        ]);
        if (!active) return;
        setStats(statsRes.data);
        setRecentContacts(contactsRes.data.contacts || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;

  if (error) {
    return (
      <div className="alert alert-error">
        <span>{error}</span>
      </div>
    );
  }

  const summary = stats?.summary || {};
  const recentCards = stats?.recentCards || [];
  const recentActivity = (stats?.recentActivity || []).filter(
    (item) => !HIDDEN_ACTIVITY_ACTIONS.has(item.action)
  );

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/contacts?search=${encodeURIComponent(q)}` : '/contacts');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>

        </div>
        <Link to="/upload" className="btn btn-primary">
          <Upload size={17} />
          Quick Upload
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Visiting Cards</div>
            <div className="stat-value">{summary.totalVisitingCards ?? 0}</div>
          </div>
          <div className="stat-icon">
            <CreditCard size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Total Contacts</div>
            <div className="stat-value">{summary.totalContacts ?? 0}</div>
          </div>
          <div className="stat-icon">
            <Users size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Total Companies</div>
            <div className="stat-value">{summary.totalCompanies ?? 0}</div>
          </div>
          <div className="stat-icon">
            <Building2 size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Cards Added Today</div>
            <div className="stat-value">{summary.cardsAddedToday ?? 0}</div>
          </div>
          <div className="stat-icon">
            <CalendarPlus size={20} />
          </div>
        </div>
      </div>

      {/* Quick Search + Quick Upload Banner */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="dashboard-quick-bar">
          <form onSubmit={handleQuickSearch} className="dashboard-quick-search">
            <input
              type="search"
              className="input"
              placeholder="Search contacts by name, phone, email..."
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              aria-label="Quick search"
            />
            <button type="submit" className="btn btn-secondary">
              <Search size={16} />
              Search
            </button>
          </form>

          <div className="dashboard-quick-actions">
            <Link to="/upload" className="btn btn-primary">
              <Upload size={16} />
              Upload Visiting Cards
            </Link>
            <Link to="/contacts/new" className="btn btn-secondary">
              Add Manually
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
          {/* Recently Added Contacts */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recently Added Contacts</h2>
              <Link to="/contacts" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                View all <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
              </Link>
            </div>

            {recentContacts.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No contacts saved yet"
                description="Upload a visiting card image and approve extracted details to populate your directory."
                action={
                  <Link to="/upload" className="btn btn-primary btn-sm">
                    Upload First Card
                  </Link>
                }
              />
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Company</th>
                      <th>Phone</th>
                      <th>City</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentContacts.map((c) => (
                      <tr key={c._id}>
                        <td>
                          <Link to={`/contacts/${c._id}`} style={{ fontWeight: 600 }}>
                            {c.fullName || c.companyName || 'Unnamed'}
                          </Link>
                          {c.designation && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {c.designation}
                            </div>
                          )}
                        </td>
                        <td>{c.companyName || '—'}</td>
                        <td>{c.phoneNumbers?.[0]?.number || '—'}</td>
                        <td>{c.address?.city || '—'}</td>
                        <td>
                          <StatusBadge status={c.verificationStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recently Uploaded Cards */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recently Uploaded Cards</h2>
              <Link to="/upload" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                Manage uploads <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
              </Link>
            </div>

            {recentCards.length === 0 ? (
              <EmptyState
                icon={CreditCard}
                title="No visiting cards uploaded"
                description="Upload visiting card images to extract contact details automatically."
              />
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Extracted Contact</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentCards.map((card) => (
                      <tr key={card._id}>
                        <td>{card.frontImage?.originalName || card._id.slice(-6)}</td>
                        <td>
                          {card.contactId?.fullName ||
                            card.contactId?.companyName ||
                            (card.processingStatus === 'Failed' ? 'Extraction failed' : 'Pending review')}
                        </td>
                        <td>
                          <StatusBadge status={card.processingStatus} />
                        </td>
                        <td>
                          <Link to={`/cards/${card._id}/review`} className="btn btn-secondary btn-sm">
                            Review
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Activity</h2>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No activity recorded"
              description="Uploads, card extractions, and contact updates appear here."
            />
          ) : (
            <div className="activity-scroll-list">
              {recentActivity.map((item) => (
                <div
                  key={item._id}
                  style={{
                    paddingBottom: 12,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <StatusBadge
                      status={item.status}
                      label={ACTIVITY_LABELS[item.action] || item.status}
                    />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.875rem', marginTop: 6 }}>
                    {cleanActivityDescription(item.description)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
