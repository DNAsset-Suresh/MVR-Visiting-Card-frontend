import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CreditCard, KeyRound, Mail } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';

export function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim() });
      setResult(res.data || { message: res.message });
      toast.success('Reset instructions prepared');
    } catch (err) {
      setError(err.message || 'Failed to process password reset request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ marginBottom: 16 }}>
          <Link
            to="/login"
            style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <span className="sidebar-brand-icon" style={{ width: 42, height: 42 }}>
            <CreditCard size={22} />
          </span>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Forgot Password</h1>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Recover access to your CardVault AI administrator account
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="alert alert-success" style={{ marginBottom: 16, flexDirection: 'column', gap: 10 }}>
            <span>{result.message}</span>
            {result.deliveryMode === 'local-preview' && result.resetPath && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                <Link to={result.resetPath} className="btn btn-primary btn-sm">
                  Open Reset Password Page <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="forgot-email">
              <Mail size={14} /> Administrator Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              className="input"
              required
              autoComplete="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
            <KeyRound size={16} />
            {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid var(--border)',
            textAlign: 'center',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
          }}
        >
          Already have a reset token?{' '}
          <Link to="/reset-password" style={{ fontWeight: 600 }}>
            Reset password now
          </Link>
        </div>
      </div>
    </div>
  );
}
