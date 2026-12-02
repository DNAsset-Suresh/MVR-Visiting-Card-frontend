import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CreditCard,
  Download,
  Eye,
  FileText,
  FlipHorizontal2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { cardsApi, exportApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { triggerBlobDownload } from '../utils/download';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { Pagination } from '../components/common/Pagination';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

function CardGalleryTile({ card, onRetry, onDelete, onExportVcf, retryingId }) {
  const [side, setSide] = useState('front');
  const hasBack = Boolean(card.backImage);
  const activeImage = side === 'back' && hasBack ? card.backImage : card.frontImage;
  const isPdf = activeImage?.mimeType === 'application/pdf';

  const contact = card.contactId || {};
  const ext = card.extractionResult || {};

  const fullName = contact.fullName || ext.fullName || 'Unassigned Contact';
  const designation = contact.designation || ext.designation || '';
  const companyName = contact.companyName || ext.companyName || '';
  const phone = contact.phoneNumbers?.[0]?.number || ext.phoneNumbers?.[0]?.number || '';
  const email = contact.emails?.[0] || ext.emails?.[0] || '';
  const city = contact.address?.city || ext.address?.city || '';
  const contactId = contact._id || null;

  return (
    <article className="card-gallery-item">
      <div className="card-gallery-media">
        {isPdf ? (
          <div style={{ color: '#cbd5e1', textAlign: 'center', padding: 16 }}>
            <FileText size={36} />
            <div style={{ fontSize: '0.8rem', marginTop: 6 }}>
              {activeImage?.originalName || 'PDF Document'}
            </div>
          </div>
        ) : (
          <img
            src={`${cardsApi.getImageUrl(card._id, side)}?v=${card.updatedAt || ''}`}
            alt={`${fullName} (${side})`}
            loading="lazy"
          />
        )}

        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            display: 'flex',
            gap: 6,
          }}
        >
          <StatusBadge status={card.processingStatus} />
        </div>

        {hasBack && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSide((prev) => (prev === 'front' ? 'back' : 'front'))}
            style={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              padding: '5px 10px',
              fontSize: '0.75rem',
            }}
            aria-label={`Flip card ${fullName} to ${side === 'front' ? 'back' : 'front'}`}
          >
            <FlipHorizontal2 size={13} />
            {side === 'front' ? 'Back' : 'Front'}
          </button>
        )}
      </div>

      <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 0 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            {fullName}
          </div>
          {(designation || companyName) && (
            <div
              style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 2,
                minWidth: 0,
              }}
            >
              <Building2 size={14} style={{ flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {[designation, companyName].filter(Boolean).join(' • ')}
              </span>
            </div>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gap: 5,
            fontSize: '0.83rem',
            color: 'var(--text-secondary)',
            flex: 1,
            minWidth: 0,
          }}
        >
          {phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
              <Phone size={13} color="var(--primary)" style={{ flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {phone}
              </span>
            </div>
          )}
          {email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
              <Mail size={13} color="var(--primary)" style={{ flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {email}
              </span>
            </div>
          )}
          {city && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
              <MapPin size={13} color="var(--primary)" style={{ flexShrink: 0 }} />
              <span>{city}</span>
            </div>
          )}
          {!phone && !email && !city && card.errorMessage && (
            <div style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{card.errorMessage}</div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 6,
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <Link to={`/cards/${card._id}/review`} className="btn btn-primary btn-sm">
              <Eye size={14} /> Review
            </Link>
            {contactId && (
              <Link to={`/contacts/${contactId}`} className="btn btn-secondary btn-sm">
                <User size={14} /> Profile
              </Link>
            )}
            {['Failed', 'Uploaded'].includes(card.processingStatus) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={retryingId === card._id}
                onClick={() => onRetry(card._id)}
              >
                <RefreshCw size={14} /> Retry
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: 4 }}>
            {contactId && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onExportVcf(contactId, fullName)}
                aria-label={`Export VCF for ${fullName}`}
                title="Export VCF"
              >
                <Download size={15} />
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onDelete(card)}
              aria-label={`Delete card ${fullName}`}
              title="Delete card"
            >
              <Trash2 size={15} color="var(--danger)" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function CardViewPage() {
  const { toast } = useToast();
  const [cards, setCards] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [retryingId, setRetryingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await cardsApi.list({
        page,
        limit: 12,
        status: statusFilter || undefined,
        search: search.trim() || undefined,
      });
      setCards(res.data.items || []);
      setPagination(res.data.pagination || null);
    } catch (err) {
      toast.error(err.message || 'Failed to load visiting cards');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search, toast]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadCards();
  };

  const handleRetry = async (cardId) => {
    setRetryingId(cardId);
    try {
      await cardsApi.reprocess(cardId, true);
      toast.info('Card queued for reprocessing');
      await loadCards();
    } catch (err) {
      toast.error(err.message || 'Retry failed');
    } finally {
      setRetryingId(null);
    }
  };

  const handleExportVcf = async (contactId, name) => {
    try {
      const res = await exportApi.downloadVcf(contactId);
      const slug = String(name || 'contact')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      triggerBlobDownload(res.data, `${slug || 'contact'}.vcf`);
      toast.success('VCF exported');
    } catch (err) {
      toast.error(err.message || 'VCF export failed');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await cardsApi.remove(deleteTarget._id);
      toast.success('Visiting card removed');
      setDeleteTarget(null);
      await loadCards();
    } catch (err) {
      toast.error(err.message || 'Failed to delete card');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Card View</h1>

        </div>

        <Link to="/upload" className="btn btn-primary">
          <Upload size={16} /> Upload Cards
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={handleSearchSubmit} className="cardview-filter-bar">
          <input
            type="search"
            className="input cardview-filter-input"
            placeholder="Search by name, company, phone, email, city, or filename..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search visiting cards"
          />

          <select
            className="select cardview-filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter cards by status"
          >
            <option value="">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Needs Review">Needs Review</option>
            <option value="Extraction Completed">Extraction Completed</option>
            <option value="Processing">Processing</option>
            <option value="Pending">Pending</option>
            <option value="Uploaded">Uploaded</option>
            <option value="Failed">Failed</option>
          </select>

          <div className="cardview-filter-actions">
            <button type="submit" className="btn btn-primary">
              <Search size={16} /> Search
            </button>

            <button type="button" className="btn btn-secondary" onClick={loadCards}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading card gallery..." />
      ) : cards.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CreditCard}
            title="No visiting cards found"
            description="Upload visiting card images or adjust your search/status filter."
            action={
              <Link to="/upload" className="btn btn-primary btn-sm">
                Upload First Card
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="cards-gallery-grid">
            {cards.map((card) => (
              <CardGalleryTile
                key={card._id}
                card={card}
                retryingId={retryingId}
                onRetry={handleRetry}
                onDelete={setDeleteTarget}
                onExportVcf={handleExportVcf}
              />
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Visiting Card"
        message={`Are you sure you want to remove "${deleteTarget?.frontImage?.originalName || 'this visiting card'
          }"?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
