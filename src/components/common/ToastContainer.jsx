import { X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} role="alert">
          <span>{t.message}</span>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => removeToast(t.id)}
            aria-label="Dismiss notification"
            style={{ padding: 4, border: 'none', background: 'transparent', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
