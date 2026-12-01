import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, RefreshCw } from 'lucide-react';
import { activityApi, cardsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { Pagination } from '../components/common/Pagination';

export function HistoryPage() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [retryingId, setRetryingId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await activityApi.list({
        page,
        limit: 20,
        action: actionFilter || undefined,
        status: statusFilter || undefined,
      });
      setItems(res.data.items || []);
      setPagination(res.data.pagination || null);
    } catch (err) {
      toast.error(err.message || 'Failed to load processing history');
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter, statusFilter, toast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleRetryCard = async (cardId) => {
    setRetryingId(cardId);
    try {
      await cardsApi.reprocess(cardId, true);
      toast.info('Card queued for retry');
      await loadHistory();
    } catch (err) {
      toast.error(err.message || 'Retry failed');
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Processing History</h1>
          <p className="page-subtitle">
            Audit trail of card uploads, Gemini extractions, approvals, edits, and exports
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select
            className="select"
            style={{ width: 220 }}
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by event type"
          >
            <option value="">All Events</option>
            <option value="IMAGE_UPLOADED">Image Uploaded</option>
            <option value="GEMINI_PROCESSING_STARTED">Gemini Started</option>
            <option value="GEMINI_EXTRACTION_COMPLETED">Extraction Completed</option>
            <option value="EXTRACTION_FAILED">Extraction Failed</option>
            <option value="CONTACT_APPROVED">Contact Approved</option>
            <option value="CONTACT_UPDATED">Contact Updated</option>
            <option value="CONTACT_DELETED">Contact Deleted</option>
            <option value="EXPORT_GENERATED">Export Generated</option>
          </select>

          <select
            className="select"
            style={{ width: 150 }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
          </select>

          <button type="button" className="btn btn-secondary btn-sm" onClick={loadHistory}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading activity history..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon={History}
            title="No history records found"
            description="Processing events and contact changes will appear here."
          />
        ) : (
          <>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Event</th>
                    <th>Entity Reference</th>
                    <th>Status</th>
                    <th>Details</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td>
                        <code>{item.action}</code>
                      </td>
                      <td>
                        {item.entityType === 'VisitingCard' && item.entityId ? (
                          <Link to={`/cards/${item.entityId}/review`}>
                            Card #{String(item.entityId).slice(-6)}
                          </Link>
                        ) : item.entityType === 'Contact' && item.entityId ? (
                          <Link to={`/contacts/${item.entityId}`}>
                            Contact #{String(item.entityId).slice(-6)}
                          </Link>
                        ) : (
                          item.entityType
                        )}
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>{item.description}</td>
                      <td>
                        {item.action === 'EXTRACTION_FAILED' && item.entityId && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={retryingId === item.entityId}
                            onClick={() => handleRetryCard(item.entityId)}
                          >
                            <RefreshCw size={14} /> Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
