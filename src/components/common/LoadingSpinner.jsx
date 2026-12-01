export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: '40px 20px',
        color: 'var(--text-secondary)',
      }}
      role="status"
      aria-live="polite"
    >
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
}
