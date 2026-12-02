export function StatusBadge({ status, label }) {
  const normalized = String(status || '').toLowerCase();

  let variant = 'badge-neutral';
  if (
    ['approved', 'completed', 'extraction completed', 'success'].includes(normalized)
  ) {
    variant = 'badge-success';
  } else if (['needs review', 'needs_review', 'warning', 'draft'].includes(normalized)) {
    variant = 'badge-warning';
  } else if (['failed', 'error'].includes(normalized)) {
    variant = 'badge-danger';
  } else if (['processing', 'pending', 'uploaded', 'info'].includes(normalized)) {
    variant = 'badge-info';
  }

  return <span className={`badge ${variant}`}>{label || status || 'Unknown'}</span>;
}
