import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Edit, Trash2 } from 'lucide-react';
import { contactsApi, exportApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { triggerBlobDownload } from '../utils/download';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ImageViewer } from '../components/cards/ImageViewer';

function DetailRow({ label, value }) {
  return (
    <div style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
        {label}
      </div>
      <div style={{ marginTop: 2, wordBreak: 'break-word' }}>{value || '—'}</div>
    </div>
  );
}

export function ContactDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    contactsApi
      .getById(id)
      .then((res) => {
        if (active) setContact(res.data.contact);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load contact');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleExportVcf = async () => {
    try {
      const res = await exportApi.downloadVcf(id);
      const slug = (contact?.fullName || contact?.companyName || 'contact')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      triggerBlobDownload(res.data, `${slug || 'contact'}.vcf`);
      toast.success('VCF exported');
    } catch (err) {
      toast.error(err.message || 'VCF export failed');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await contactsApi.remove(id);
      toast.success('Contact deleted');
      navigate('/contacts');
    } catch (err) {
      toast.error(err.message || 'Failed to delete contact');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading contact profile..." />;

  if (error || !contact) {
    return (
      <div className="card">
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          {error || 'Contact not found'}
        </div>
        <Link to="/contacts" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Contacts
        </Link>
      </div>
    );
  }

  const cardForViewer = contact.cardId
    ? {
        _id: contact.cardId._id || contact.cardId,
        frontImage: contact.cardId.frontImage || contact.cardImages?.front,
        backImage: contact.cardId.backImage || contact.cardImages?.back,
        updatedAt: contact.updatedAt,
      }
    : null;

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 className="page-title">
              {contact.fullName || contact.companyName || 'Contact Profile'}
            </h1>
            <StatusBadge status={contact.verificationStatus} />
          </div>
          <p className="page-subtitle">
            {[contact.designation, contact.companyName].filter(Boolean).join(' • ') ||
              'Digitized contact record'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/contacts" className="btn btn-secondary">
            <ArrowLeft size={16} /> Back to Contacts
          </Link>
          <button type="button" className="btn btn-secondary" onClick={handleExportVcf}>
            <Download size={16} /> Export VCF
          </button>
          <Link to={`/contacts/${id}/edit`} className="btn btn-primary">
            <Edit size={16} /> Edit
          </Link>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      <div className={cardForViewer ? 'review-layout' : ''}>
        {cardForViewer && <ImageViewer card={cardForViewer} />}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="two-col-grid">
            <div className="card">
              <h2 className="card-title" style={{ marginBottom: 10 }}>
                Personal Details
              </h2>
              <DetailRow label="Full Name" value={contact.fullName} />
              <DetailRow label="Designation" value={contact.designation} />
              <DetailRow label="Verification Status" value={contact.verificationStatus} />
            </div>

            <div className="card">
              <h2 className="card-title" style={{ marginBottom: 10 }}>
                Company Details
              </h2>
              <DetailRow label="Company Name" value={contact.companyName} />
              <DetailRow label="Industry" value={contact.industry} />
              <DetailRow
                label="Website"
                value={
                  contact.website ? (
                    <a href={contact.website.startsWith('http') ? contact.website : `https://${contact.website}`} target="_blank" rel="noreferrer">
                      {contact.website}
                    </a>
                  ) : (
                    ''
                  )
                }
              />
            </div>
          </div>

          <div className="two-col-grid">
            <div className="card">
              <h2 className="card-title" style={{ marginBottom: 10 }}>
                Contact Details
              </h2>
              <DetailRow
                label="Phone Numbers"
                value={
                  contact.phoneNumbers?.length
                    ? contact.phoneNumbers.map((p, idx) => (
                        <div key={idx}>
                          {p.number}{' '}
                          <span className="badge badge-neutral" style={{ marginLeft: 4 }}>
                            {p.type}
                          </span>
                        </div>
                      ))
                    : ''
                }
              />
              <DetailRow
                label="Email Addresses"
                value={
                  contact.emails?.length
                    ? contact.emails.map((email) => (
                        <div key={email}>
                          <a href={`mailto:${email}`}>{email}</a>
                        </div>
                      ))
                    : ''
                }
              />
            </div>

            <div className="card">
              <h2 className="card-title" style={{ marginBottom: 10 }}>
                Address
              </h2>
              <DetailRow label="Street" value={contact.address?.street} />
              <DetailRow label="Area" value={contact.address?.area} />
              <DetailRow label="City" value={contact.address?.city} />
              <DetailRow label="District" value={contact.address?.district} />
              <DetailRow label="State" value={contact.address?.state} />
              <DetailRow label="Country" value={contact.address?.country} />
              <DetailRow label="PIN Code" value={contact.address?.pinCode} />
            </div>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 10 }}>
              Additional Details
            </h2>
            <DetailRow label="LinkedIn" value={contact.socialLinks?.linkedin} />
            <DetailRow label="Facebook" value={contact.socialLinks?.facebook} />
            <DetailRow label="Instagram" value={contact.socialLinks?.instagram} />
            <DetailRow
              label="Other Social Links"
              value={contact.socialLinks?.other?.join(', ')}
            />
            <DetailRow label="QR Code Data" value={contact.qrCodeData} />
            <DetailRow label="Notes" value={contact.notes} />
            <DetailRow
              label="Uploaded / Created Date"
              value={new Date(contact.createdAt).toLocaleString()}
            />
            <DetailRow
              label="Last Updated Date"
              value={new Date(contact.updatedAt).toLocaleString()}
            />
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Contact"
        message={`Are you sure you want to delete "${
          contact.fullName || contact.companyName || 'this contact'
        }"?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
