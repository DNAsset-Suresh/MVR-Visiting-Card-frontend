import { Cpu, QrCode, Sparkles, UploadCloud } from 'lucide-react';

export function HeroCssFallback() {
  return (
    <div className="css-3d-stage" aria-label="3D visiting card preview">
      <div className="css-3d-platform" />
      <div className="css-3d-card-back" />
      <div className="css-3d-card-main">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              color: '#145BFF',
              letterSpacing: '0.06em',
            }}
          >
            CARDVAULT AI
          </span>
          <Sparkles size={16} color="#087EFF" />
        </div>
        <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#101C42' }}>
          Aarav Mehta
        </div>
        <div style={{ fontSize: '0.8rem', color: '#66738F', marginBottom: 14 }}>
          VP of Partnerships • NexCloud
        </div>
        <div style={{ fontSize: '0.76rem', color: '#101C42', display: 'grid', gap: 4 }}>
          <span>+1 (415) 890-2410</span>
          <span>aarav@nexcloud.io</span>
          <span>San Francisco, CA</span>
        </div>
      </div>
    </div>
  );
}

export function WorkflowCssFallback({ step }) {
  const config = {
    1: { icon: UploadCloud, label: '3D Card Upload Ready' },
    2: { icon: Cpu, label: 'Gemini AI Extraction' },
    3: { icon: QrCode, label: 'Digital Contact & QR' },
  }[step] || { icon: Sparkles, label: '3D Preview' };

  const Icon = config.icon;
  return (
    <div className="css-3d-stage">
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          color: 'var(--primary)',
        }}
      >
        <div className="feature-icon-3d" style={{ marginBottom: 0 }}>
          <Icon size={26} />
        </div>
        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          {config.label}
        </span>
      </div>
    </div>
  );
}
