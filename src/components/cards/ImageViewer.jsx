import { useState } from 'react';
import { Maximize2, RefreshCw, X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { cardsApi } from '../../api/endpoints';

export function ImageViewer({ card, onReplaceImage, replacing = false }) {
  const [side, setSide] = useState('front');
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [cacheBust, setCacheBust] = useState(0);

  const hasFront = Boolean(card?.frontImage);
  const hasBack = Boolean(card?.backImage);
  const activeExists = side === 'front' ? hasFront : hasBack;
  const imageUrl = activeExists
    ? `${cardsApi.getImageUrl(card._id, side)}?v=${cacheBust}-${card.updatedAt || ''}`
    : '';
  const isPdf =
    (side === 'front' ? card?.frontImage?.mimeType : card?.backImage?.mimeType) ===
    'application/pdf';

  const handleFileReplace = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onReplaceImage) return;
    await onReplaceImage(side, file);
    setCacheBust((c) => c + 1);
  };

  return (
    <div className="card image-viewer-card">
      <div className="card-header" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${side === 'front' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setSide('front');
              setZoom(1);
            }}
          >
            Front Side
          </button>
          <button
            type="button"
            className={`btn btn-sm ${side === 'back' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setSide('back');
              setZoom(1);
            }}
          >
            Back Side {hasBack ? '' : '(None)'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out"
            disabled={!activeExists || isPdf}
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setZoom(1)}
            aria-label="Reset zoom"
            disabled={!activeExists || isPdf}
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in"
            disabled={!activeExists || isPdf}
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setExpanded(true)}
            aria-label="Expand image preview"
            disabled={!activeExists}
          >
            <Maximize2 size={15} />
          </button>
        </div>
      </div>

      <div className="image-viewer-box">
        {activeExists ? (
          isPdf ? (
            <iframe
              title={`Visiting card ${side} PDF`}
              src={imageUrl}
              style={{ width: '100%', height: 380, border: 'none', background: '#fff' }}
            />
          ) : (
            <img
              src={imageUrl}
              alt={`Visiting card ${side}`}
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            />
          )
        ) : (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: 24 }}>
            No {side} image uploaded for this card.
          </div>
        )}
      </div>

      {onReplaceImage && (
        <div
          style={{
            marginTop: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Zoom: {Math.round(zoom * 100)}%
          </span>
          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
            <RefreshCw size={14} />
            {replacing
              ? 'Uploading...'
              : activeExists
              ? `Replace ${side} image`
              : `Upload ${side} image`}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={handleFileReplace}
              disabled={replacing}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      )}

      {expanded && activeExists && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Expanded card preview">
          <div className="modal-panel modal-panel-wide">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Visiting Card ({side === 'front' ? 'Front' : 'Back'})</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setExpanded(false)}
                aria-label="Close expanded preview"
              >
                <X size={16} />
                Close
              </button>
            </div>
            <div
              style={{
                background: '#0f172a',
                borderRadius: 10,
                padding: 16,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              {isPdf ? (
                <iframe
                  title={`Expanded ${side} PDF`}
                  src={imageUrl}
                  style={{ width: '100%', height: '70vh', border: 'none', background: '#fff' }}
                />
              ) : (
                <img
                  src={imageUrl}
                  alt={`Expanded visiting card ${side}`}
                  style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain' }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
