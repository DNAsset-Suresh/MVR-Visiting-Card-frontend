export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '44px 20px',
        color: 'var(--text-secondary)',
      }}
    >
      {Icon && (
        <div
          style={{
            width: 52,
            height: 52,
            margin: '0 auto 14px',
            borderRadius: '50%',
            background: 'var(--bg-subtle)',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={24} />
        </div>
      )}
      <h3 style={{ margin: '0 0 6px', color: 'var(--text-primary)', fontSize: '1.05rem' }}>
        {title}
      </h3>
      {description && (
        <p style={{ margin: '0 auto 16px', maxWidth: 420, fontSize: '0.9rem' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
