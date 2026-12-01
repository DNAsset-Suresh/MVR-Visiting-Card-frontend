import { AlertTriangle } from 'lucide-react';

export function DuplicateModal({
  open,
  duplicates = [],
  submitting = false,
  onSaveAsNew,
  onUpdateExisting,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="dup-modal-title">
      <div className="modal-panel" style={{ maxWidth: 640 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <AlertTriangle size={22} color="var(--warning)" />
          <h3 id="dup-modal-title" style={{ margin: 0 }}>
            Possible Duplicate Contact(s) Found
          </h3>
        </div>
        <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>
          Matching contact details already exist in your directory. Choose whether to save this as a
          new contact or update an existing record. Contacts are never merged automatically.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {duplicates.map((dup) => (
            <div
              key={dup._id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 12,
                background: 'var(--bg-app)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>
                  {dup.fullName || dup.companyName || 'Unnamed Contact'}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {[dup.designation, dup.companyName, dup.address?.city].filter(Boolean).join(' • ')}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {(dup.phoneNumbers || []).map((p) => p.number).join(', ')}
                  {dup.emails?.length ? ` | ${dup.emails.join(', ')}` : ''}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {(dup.matchReasons || []).map((reason) => (
                    <span key={reason} className="badge badge-warning">
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={submitting}
                onClick={() => onUpdateExisting(dup._id)}
              >
                Update Existing Contact
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onSaveAsNew}
            disabled={submitting}
          >
            {submitting ? 'Saving...' : 'Save as New Contact'}
          </button>
        </div>
      </div>
    </div>
  );
}
