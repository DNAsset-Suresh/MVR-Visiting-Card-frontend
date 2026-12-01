import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  Cloud,
  Cpu,
  CreditCard,
  Play,
  QrCode,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import { publicApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroCssFallback, WorkflowCssFallback } from '../components/three/WebGLFallback';

const HeroCardsScene = lazy(() => import('../components/three/HeroCardsScene'));
const WorkflowStage3D = lazy(() => import('../components/three/WorkflowScenes'));

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Card Scanning',
    description:
      'Instantly extract names, titles, phones, emails, addresses, and QR details directly with Gemini AI.',
  },
  {
    icon: Users,
    title: 'Smart Contact Hub',
    description:
      'Organize and manage all digitized contacts with instant search, city/industry filters, and duplicate checks.',
  },
  {
    icon: Cloud,
    title: 'Cross-Device Sync',
    description:
      'Access your contacts anywhere from desktop, tablet, or mobile—including direct camera capture on the go.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure & Private',
    description:
      'Keep business contact information protected with HttpOnly JWT auth, encrypted passwords, and private card storage.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: 1,
    badge: 'Step 01',
    title: 'Upload Card',
    description:
      'Drag and drop single or bulk visiting card images (front & back supported) or snap directly from mobile.',
  },
  {
    step: 2,
    badge: 'Step 02',
    title: 'Let AI Work',
    description:
      'Gemini reads card layouts directly—no separate OCR engine needed—and flags uncertain fields for quick review.',
  },
  {
    step: 3,
    badge: 'Step 03',
    title: 'Manage & Share',
    description:
      'Approve into MongoDB after duplicate checks, then search, view profiles, or export to Excel, CSV, and VCF.',
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'Placeholder testimonial: Converting stacks of conference visiting cards into clean Excel and VCF contacts now takes minutes instead of hours.',
    author: 'Priya Nair (Sample Placeholder)',
    role: 'Enterprise Sales Lead',
  },
  {
    quote:
      'Placeholder testimonial: Front-and-back card support and uncertain-field highlighting make manual verification fast and reliable.',
    author: 'Marcus Chen (Sample Placeholder)',
    role: 'Operations Director',
  },
  {
    quote:
      'Placeholder testimonial: Having duplicate detection before saving keeps our company directory clean after every trade show.',
    author: 'Elena Rostova (Sample Placeholder)',
    role: 'Partnerships Manager',
  },
];

const FAQS = [
  {
    q: 'Does CardVault AI use a separate OCR engine like Tesseract?',
    a: 'No. Uploaded card images are sent securely from the backend directly to Google Gemini multimodal models, returning structured JSON validated by Zod before you review and approve.',
  },
  {
    q: 'Can I upload both front and back sides of a visiting card?',
    a: 'Yes. In paired mode you can upload both front and back images together so Gemini combines details from both sides into a single unified digital contact record.',
  },
  {
    q: 'Can I review and edit extracted fields before saving?',
    a: 'Yes. Nothing is saved or approved automatically without your confirmation. You can inspect the original card side-by-side, edit any field, add multiple phones/emails, or save as a draft.',
  },
  {
    q: 'What export formats are supported?',
    a: 'You can export all contacts, filtered search results, selected rows, or individual profiles to Excel (.xlsx), CSV (.csv), and vCard (.vcf).',
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('home');
  const [demoOpen, setDemoOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [liveStats, setLiveStats] = useState(null);

  useEffect(() => {
    let mounted = true;
    publicApi
      .getStats()
      .then((res) => {
        if (mounted) setLiveStats(res.data);
      })
      .catch(() => {
        // Silently degrade if backend is unreachable during static render
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const sectionIds = ['home', 'features', 'how-it-works', 'testimonials', 'faq'];
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px' }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const statItems = [
    {
      value: liveStats ? String(liveStats.totalCardsProcessed) : '—',
      label: 'Visiting Cards Uploaded',
    },
    {
      value: liveStats ? String(liveStats.totalContacts) : '—',
      label: 'Contacts Saved in MongoDB',
    },
    {
      value: liveStats ? String(liveStats.totalCompanies) : '—',
      label: 'Companies Indexed',
    },
    {
      value:
        liveStats && liveStats.extractionSuccessRate !== null
          ? `${liveStats.extractionSuccessRate}%`
          : 'Ready',
      label: 'Live Extraction Success Rate',
    },
  ];

  return (
    <div className="landing-root">
      <LandingNavbar activeSection={activeSection} onNavigateSection={setActiveSection} />

      {/* HERO SECTION */}
      <section id="home" className="hero-section">
        <div className="landing-container">
          <div className="hero-grid">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="hero-badge">
                <Sparkles size={15} />
                <span>Powered by Gemini AI</span>
              </div>

              <h1 className="hero-title">
                Smart Visiting Card{' '}
                <span className="hero-gradient-text">Manager</span>
              </h1>

              <div className="hero-subheading">
                Scan • Digitize • Organize • Connect
              </div>

              <p className="hero-description">
                Turn your business cards into powerful digital contacts with AI. Manage your
                professional network effortlessly.
              </p>

              <div className="hero-cta-row">
                <Link
                  to={user ? '/upload' : '/login'}
                  className="btn btn-primary btn-lg"
                >
                  {user ? 'Upload Visiting Cards' : 'Admin Sign In'}
                  <ArrowRight size={18} />
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setDemoOpen(true)}
                >
                  <Play size={16} />
                  Watch Demo
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="hero-canvas-frame"
            >
              <Suspense fallback={<HeroCssFallback />}>
                <HeroCardsScene />
              </Suspense>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="section-block">
        <div className="landing-container">
          <div className="section-header-center">
            <span className="section-eyebrow">Capabilities</span>
            <h2 className="section-title">Everything You Need to Digitize Cards</h2>
            <p className="section-subtitle">
              Built on direct Gemini multimodal vision, structured review workflows, and clean
              contact exports.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  className="feature-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                >
                  <div className="feature-icon-3d">
                    <Icon size={25} />
                  </div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '1.12rem' }}>{feat.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="section-block">
        <div className="landing-container">
          <div className="section-header-center">
            <span className="section-eyebrow">3-Step Workflow</span>
            <h2 className="section-title">From Physical Card to Digital Contact</h2>
            <p className="section-subtitle">
              Upload single or bulk cards, inspect Gemini extractions side-by-side, and export
              anywhere.
            </p>
          </div>

          <div className="workflow-grid">
            {WORKFLOW_STEPS.map((item, idx) => (
              <motion.div
                key={item.title}
                className="workflow-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-info">{item.badge}</span>
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight size={17} color="var(--primary)" aria-hidden="true" />
                  )}
                </div>

                <div className="workflow-canvas-box">
                  <Suspense fallback={<WorkflowCssFallback step={item.step} />}>
                    <WorkflowStage3D step={item.step} />
                  </Suspense>
                </div>

                <div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem' }}>{item.title}</h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE STATISTICS SECTION */}
      <section className="section-block" style={{ paddingTop: 24, paddingBottom: 42 }}>
        <div className="landing-container">
          <motion.div
            className="stats-banner"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
          >
            {statItems.map((stat) => (
              <div key={stat.label} className="stat-metric-item">
                <div className="stat-metric-value">{stat.value}</div>
                <div className="stat-metric-label">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section id="testimonials" className="section-block">
        <div className="landing-container">
          <div className="section-header-center">
            <span className="section-eyebrow">Sample Testimonials (Placeholder)</span>
            <h2 className="section-title">Designed for High-Volume Card Digitization</h2>
            <p className="section-subtitle">
              Example workflow testimonials shown below are placeholder content until customer
              reviews are added.
            </p>
          </div>

          <div className="testimonials-grid">
            {SAMPLE_TESTIMONIALS.map((item, idx) => (
              <motion.div
                key={item.author}
                className="testimonial-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
              >
                <p style={{ margin: 0, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.author}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="section-block">
        <div className="landing-container">
          <div className="section-header-center">
            <span className="section-eyebrow">FAQ</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-subtitle">
              Learn how Gemini image extraction, manual review, and exports work in CardVault AI.
            </p>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className="faq-answer">{item.a}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: '28px 0',
          marginTop: 24,
          background: 'var(--glass-bg)',
        }}
      >
        <div
          className="landing-container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
            <span className="sidebar-brand-icon" style={{ width: 28, height: 28 }}>
              <CreditCard size={15} />
            </span>
            <span>CardVault AI — Smart Visiting Card Manager</span>
          </div>

          <div style={{ display: 'flex', gap: 18, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            <Link to="/login">Admin Sign In</Link>
            <Link to="/dashboard">Workspace</Link>
          </div>
        </div>
      </footer>

      {/* INTERACTIVE DEMO MODAL */}
      {demoOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
        >
          <div className="modal-panel" style={{ maxWidth: 680 }}>
            <div className="card-header">
              <h3 id="demo-modal-title" style={{ margin: 0 }}>
                CardVault AI Interactive Pipeline Preview
              </h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setDemoOpen(false)}
                aria-label="Close demo"
              >
                <X size={16} /> Close
              </button>
            </div>

            <div style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
              <div className="card" style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
                <UploadCloud size={22} color="var(--primary)" />
                <div>
                  <strong>1. Upload Front & Back Images</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Supports JPG, PNG, WEBP, and PDF with magic-byte validation and background queueing.
                  </div>
                </div>
              </div>
              <div className="card" style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
                <Cpu size={22} color="var(--primary)" />
                <div>
                  <strong>2. Direct Gemini Multimodal Extraction</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Extracts names, designations, multiple phones, emails, full address, social links, and QR text into strict JSON.
                  </div>
                </div>
              </div>
              <div className="card" style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
                <QrCode size={22} color="var(--primary)" />
                <div>
                  <strong>3. Side-by-Side Review & Export</strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    Approve verified contacts with duplicate detection and export to Excel (.xlsx), CSV, or VCF.
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setDemoOpen(false)}>
                Close
              </button>
              <Link
                to={user ? '/upload' : '/login'}
                className="btn btn-primary"
                onClick={() => setDemoOpen(false)}
              >
                {user ? 'Go to Upload Page' : 'Sign In as Admin'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
