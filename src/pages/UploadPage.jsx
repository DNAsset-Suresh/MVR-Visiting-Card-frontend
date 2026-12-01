import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Eye,
  FileImage,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { cardsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

export function UploadPage() {
  const { toast } = useToast();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [uploadMode, setUploadMode] = useState('bulk'); // 'paired' | 'bulk'
  const [frontPair, setFrontPair] = useState(null);
  const [backPair, setBackPair] = useState(null);
  const [bulkFiles, setBulkFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [cards, setCards] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [retryingId, setRetryingId] = useState(null);

  const fetchCards = useCallback(async () => {
    try {
      const res = await cardsApi.list({
        limit: 50,
        status: statusFilter || undefined,
      });
      setCards(res.data.items || []);
      setSummary(res.data.summary || null);
    } catch (err) {
      toast.error(err.message || 'Failed to load uploaded cards');
    } finally {
      setLoadingList(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  // Poll every 2.5 seconds while any card is Pending or Processing
  useEffect(() => {
    const hasActive = cards.some((c) => ['Pending', 'Processing', 'Uploaded'].includes(c.processingStatus));
    if (!hasActive) return undefined;
    const timer = setInterval(fetchCards, 2500);
    return () => clearInterval(timer);
  }, [cards, fetchCards]);

  const makePreviewItem = (file) => ({
    id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
    file,
    previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
  });

  const addSelectedFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    if (uploadMode === 'paired') {
      if (!frontPair) {
        setFrontPair(makePreviewItem(incoming[0]));
        if (incoming[1]) setBackPair(makePreviewItem(incoming[1]));
      } else if (!backPair) {
        setBackPair(makePreviewItem(incoming[0]));
      } else {
        setFrontPair(makePreviewItem(incoming[0]));
      }
      return;
    }

    setBulkFiles((prev) => [...prev, ...incoming.map(makePreviewItem)]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    addSelectedFiles(e.dataTransfer.files);
  };

  const handleUpload = async () => {
    const formData = new FormData();
    if (uploadMode === 'paired') {
      if (!frontPair) {
        toast.warning('Please select at least the front card image.');
        return;
      }
      formData.append('mode', 'paired');
      formData.append('front', frontPair.file);
      if (backPair) {
        formData.append('back', backPair.file);
      }
    } else {
      if (bulkFiles.length === 0) {
        toast.warning('Please select one or more visiting card images.');
        return;
      }
      formData.append('mode', 'bulk');
      for (const item of bulkFiles) {
        formData.append('cards', item.file);
      }
    }

    setUploading(true);
    setUploadProgress(0);
    try {
      const res = await cardsApi.upload(formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      });
      toast.success(res.message || 'Cards uploaded and queued for Gemini extraction');
      setFrontPair(null);
      setBackPair(null);
      setBulkFiles([]);
      setUploadProgress(0);
      await fetchCards();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRetry = async (cardId) => {
    setRetryingId(cardId);
    try {
      await cardsApi.reprocess(cardId, true);
      toast.info('Card queued for Gemini reprocessing');
      await fetchCards();
    } catch (err) {
      toast.error(err.message || 'Failed to queue retry');
    } finally {
      setRetryingId(null);
    }
  };

  const handleDeleteCard = async (cardId) => {
    try {
      await cardsApi.remove(cardId);
      toast.info('Visiting card removed');
      await fetchCards();
    } catch (err) {
      toast.error(err.message || 'Failed to delete card');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Upload Visiting Cards</h1>
          <p className="page-subtitle">
            Upload single, front & back, or bulk visiting cards for direct Gemini image extraction
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${uploadMode === 'bulk' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setUploadMode('bulk')}
          >
            Single / Bulk Cards
          </button>
          <button
            type="button"
            className={`btn btn-sm ${uploadMode === 'paired' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setUploadMode('paired')}
          >
            Front & Back Card
          </button>
        </div>
      </div>

      {/* Upload Area */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div
          className={`dropzone ${dragActive ? 'drag-active' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          aria-label="Drop visiting card files here or click to browse"
        >
          <UploadCloud size={36} color="var(--primary)" style={{ marginBottom: 8 }} />
          <h3 style={{ margin: '0 0 6px' }}>
            {uploadMode === 'paired'
              ? 'Upload Front & Back Images of One Card'
              : 'Drag & drop visiting card images here'}
          </h3>
          <p style={{ margin: '0 0 14px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Supported formats: JPG, JPEG, PNG, WEBP, PDF (max 10 MB per file)
          </p>

          <div
            style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => cameraInputRef.current?.click()}
            >
              <Camera size={15} />
              Capture with Camera
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            multiple={uploadMode === 'bulk'}
            onChange={(e) => {
              addSelectedFiles(e.target.files);
              e.target.value = '';
            }}
            style={{ display: 'none' }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              addSelectedFiles(e.target.files);
              e.target.value = '';
            }}
            style={{ display: 'none' }}
          />
        </div>

        {/* Paired Front/Back Preview */}
        {uploadMode === 'paired' && (frontPair || backPair) && (
          <div className="two-col-grid" style={{ marginTop: 18 }}>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong>Front Side</strong>
                {frontPair && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setFrontPair(null)}
                  >
                    <X size={14} /> Remove
                  </button>
                )}
              </div>
              {frontPair ? (
                frontPair.previewUrl ? (
                  <img
                    src={frontPair.previewUrl}
                    alt="Front preview"
                    style={{ width: '100%', maxHeight: 180, objectFit: 'contain', borderRadius: 8 }}
                  />
                ) : (
                  <div>{frontPair.file.name}</div>
                )
              ) : (
                <div style={{ color: 'var(--text-muted)' }}>No front image selected</div>
              )}
            </div>

            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong>Back Side (Optional)</strong>
                {backPair && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setBackPair(null)}
                  >
                    <X size={14} /> Remove
                  </button>
                )}
              </div>
              {backPair ? (
                backPair.previewUrl ? (
                  <img
                    src={backPair.previewUrl}
                    alt="Back preview"
                    style={{ width: '100%', maxHeight: 180, objectFit: 'contain', borderRadius: 8 }}
                  />
                ) : (
                  <div>{backPair.file.name}</div>
                )
              ) : (
                <div style={{ color: 'var(--text-muted)' }}>Optional back side not selected</div>
              )}
            </div>
          </div>
        )}

        {/* Bulk Previews */}
        {uploadMode === 'bulk' && bulkFiles.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <strong>{bulkFiles.length} file(s) ready to upload</strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBulkFiles([])}>
                Clear all
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                gap: 12,
              }}
            >
              {bulkFiles.map((item) => (
                <div
                  key={item.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 10,
                    position: 'relative',
                    background: 'var(--bg-app)',
                  }}
                >
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => setBulkFiles((prev) => prev.filter((x) => x.id !== item.id))}
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      border: 'none',
                      borderRadius: '50%',
                      width: 24,
                      height: 24,
                      background: 'rgba(15,23,42,0.7)',
                      color: '#fff',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={13} />
                  </button>
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 6 }}
                    />
                  ) : (
                    <div
                      style={{
                        height: 100,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--bg-subtle)',
                        borderRadius: 6,
                      }}
                    >
                      <FileImage size={28} color="var(--text-muted)" />
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: '0.78rem',
                      marginTop: 6,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.file.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {uploading && (
          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span>Uploading files...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div
              style={{
                height: 8,
                background: 'var(--bg-subtle)',
                borderRadius: 999,
                overflow: 'hidden',
                marginTop: 6,
              }}
            >
              <div
                style={{
                  width: `${uploadProgress}%`,
                  height: '100%',
                  background: 'var(--primary)',
                  transition: 'width 0.15s ease',
                }}
              />
            </div>
          </div>
        )}

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={uploading || (uploadMode === 'paired' ? !frontPair : bulkFiles.length === 0)}
            onClick={handleUpload}
          >
            <UploadCloud size={17} />
            {uploading ? 'Uploading...' : 'Upload & Extract with Gemini'}
          </button>
        </div>
      </div>

      {/* Processing Queue Summary & Card List */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="card-title">Uploaded Cards & Extraction Status</h2>
            {summary && (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Total: {summary.total} • Pending/Processing: {summary.pending + summary.processing} •
                Completed/Review: {summary.completed + summary.needsReview} • Approved:{' '}
                {summary.approved} • Failed: {summary.failed}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <select
              className="select"
              style={{ width: 180 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter cards by status"
            >
              <option value="">All Statuses</option>
              <option value="Uploaded">Uploaded</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Extraction Completed">Extraction Completed</option>
              <option value="Needs Review">Needs Review</option>
              <option value="Approved">Approved</option>
              <option value="Failed">Failed</option>
            </select>

            <button type="button" className="btn btn-secondary btn-sm" onClick={fetchCards}>
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
        </div>

        {loadingList ? (
          <LoadingSpinner label="Loading uploaded cards..." />
        ) : cards.length === 0 ? (
          <EmptyState
            icon={FileImage}
            title="No visiting cards found"
            description="Upload visiting card images above to start Gemini extraction."
          />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Card File</th>
                  <th>Sides</th>
                  <th>Extracted Summary</th>
                  <th>Status</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cards.map((card) => (
                  <tr key={card._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {card.frontImage?.originalName || card._id.slice(-6)}
                      </div>
                      {card.errorMessage && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--danger)', maxWidth: 280 }}>
                          {card.errorMessage}
                        </div>
                      )}
                    </td>
                    <td>{card.backImage ? 'Front + Back' : 'Front'}</td>
                    <td>
                      {card.extractionResult?.fullName ||
                        card.extractionResult?.companyName ||
                        card.contactId?.fullName ||
                        '—'}
                    </td>
                    <td>
                      <StatusBadge status={card.processingStatus} />
                    </td>
                    <td>{new Date(card.createdAt).toLocaleString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/cards/${card._id}/review`} className="btn btn-primary btn-sm">
                          <Eye size={14} />
                          Review
                        </Link>
                        {['Failed', 'Uploaded'].includes(card.processingStatus) && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={retryingId === card._id}
                            onClick={() => handleRetry(card._id)}
                          >
                            <RefreshCw size={14} />
                            Retry
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDeleteCard(card._id)}
                          aria-label={`Delete card ${card._id}`}
                        >
                          <Trash2 size={15} color="var(--danger)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
