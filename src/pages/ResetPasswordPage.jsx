import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, CreditCard, KeyRound, Lock } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { PasswordInput } from '../components/common/PasswordInput';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const urlToken = searchParams.get('token') || '';
  const [token, setToken] = useState(urlToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token.trim()) {
      setError('A valid reset token is required.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resetPassword({
        token: token.trim(),
        newPassword,
      });
      toast.success('Password reset successfully. Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to reset password');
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
            <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Reset Password</h1>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Set a new administrator password for CardVault AI
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!urlToken && (
            <div className="form-group">
              <label className="form-label" htmlFor="reset-token">
                <KeyRound size={14} /> Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                className="input"
                required
                placeholder="Paste your password reset token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="reset-new-password">
              <Lock size={14} /> New Password (min 8 characters)
            </label>
            <PasswordInput
              id="reset-new-password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reset-confirm-password">
              <Lock size={14} /> Confirm New Password
            </label>
            <PasswordInput
              id="reset-confirm-password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
            <CheckCircle2 size={16} />
            {submitting ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
