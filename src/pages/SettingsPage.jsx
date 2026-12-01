import { useEffect, useState } from 'react';
import { KeyRound, Server, Sparkles } from 'lucide-react';
import { authApi, settingsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';

export function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [geminiModel, setGeminiModel] = useState('');
  const [savingModel, setSavingModel] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    settingsApi
      .get()
      .then((res) => {
        setSettings(res.data);
        setGeminiModel(res.data?.gemini?.model || '');
      })
      .catch((err) => toast.error(err.message || 'Failed to load settings'))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleSaveModel = async (e) => {
    e.preventDefault();
    setSavingModel(true);
    try {
      const res = await settingsApi.update({ geminiModel });
      setSettings((prev) => ({ ...prev, gemini: res.data.gemini }));
      toast.success('Gemini model updated for active server session');
    } catch (err) {
      toast.error(err.message || 'Failed to update model');
    } finally {
      setSavingModel(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      toast.success('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading settings..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Gemini API status, storage configuration, queue limits, and account security
          </p>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} color="var(--primary)" /> Gemini AI Configuration
            </h2>
            <StatusBadge
              status={settings?.gemini?.apiKeyConfigured ? 'Completed' : 'Failed'}
            />
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 0 }}>
            API Key Status:{' '}
            <strong>
              {settings?.gemini?.apiKeyConfigured
                ? 'Configured securely on backend (.env)'
                : 'Not configured — add GEMINI_API_KEY in server .env'}
            </strong>
          </p>

          <form onSubmit={handleSaveModel} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="gemini-model-input">
                Active Gemini Model
              </label>
              <input
                id="gemini-model-input"
                className="input"
                value={geminiModel}
                onChange={(e) => setGeminiModel(e.target.value)}
                placeholder="e.g. gemini-3.8-flash"
                required
              />
            </div>
            <div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={savingModel}>
                {savingModel ? 'Saving...' : 'Update Active Model'}
              </button>
            </div>
          </form>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />

          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.95rem', marginTop: 0 }}>
            <Server size={16} /> Storage & Queue Policy
          </h3>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', display: 'grid', gap: 6 }}>
            <div>Storage Provider: <strong>{settings?.storage?.provider}</strong></div>
            <div>Max File Size: <strong>{settings?.storage?.maxFileSizeMb} MB</strong></div>
            <div>Image Retention: <strong>{settings?.storage?.imageRetentionDays} days</strong></div>
            <div>Queue Backend: <strong>{settings?.queue?.backend}</strong></div>
            <div>
              Worker Concurrency / RPM Limit:{' '}
              <strong>
                {settings?.queue?.concurrency} workers / {settings?.queue?.geminiRpmLimit} RPM
              </strong>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <KeyRound size={18} color="var(--primary)" /> Change Password
            </h2>
          </div>

          <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="current-password">
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                className="input"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-password">
                New Password (min 8 characters)
              </label>
              <input
                id="new-password"
                type="password"
                className="input"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
