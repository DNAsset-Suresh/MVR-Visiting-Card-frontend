import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { cardsApi, contactsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { ImageViewer } from '../components/cards/ImageViewer';
import { ContactForm } from '../components/contacts/ContactForm';
import { DuplicateModal } from '../components/contacts/DuplicateModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusBadge } from '../components/common/StatusBadge';

export function ReviewCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reprocessing, setReprocessing] = useState(false);
  const [replacing, setReplacing] = useState(false);

  const [pendingSave, setPendingSave] = useState(null);
  const [duplicates, setDuplicates] = useState([]);

  const loadCard = useCallback(async () => {
    try {
      const res = await cardsApi.getById(id);
      setCard(res.data.card);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load visiting card');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCard();
  }, [loadCard]);

  // Auto-refresh while Pending or Processing
  useEffect(() => {
    if (!card || !['Pending', 'Processing'].includes(card.processingStatus)) return undefined;
    const timer = setInterval(loadCard, 2500);
    return () => clearInterval(timer);
  }, [card, loadCard]);

  const handleReprocess = async () => {
    setReprocessing(true);
    try {
      const res = await cardsApi.reprocess(id, false);
      setCard(res.data.card);
      toast.success('Gemini extraction refreshed');
    } catch (err) {
      toast.error(err.message || 'Reprocessing failed');
      await loadCard();
    } finally {
      setReprocessing(false);
    }
  };

  const handleReplaceImage = async (side, file) => {
    setReplacing(true);
    try {
      const res = await cardsApi.replaceImage(id, side, file);
      setCard(res.data.card);
      toast.success(`Updated ${side} image`);
    } catch (err) {
      toast.error(err.message || 'Failed to replace image');
    } finally {
      setReplacing(false);
    }
  };

  const persistContact = async (payload, verificationStatus, { forceCreate = false, updateId = null } = {}) => {
    setSubmitting(true);
    try {
      if (updateId) {
        const res = await contactsApi.update(updateId, {
          ...payload,
          cardId: id,
          verificationStatus,
        });
        toast.success('Existing contact updated');
        setPendingSave(null);
        setDuplicates([]);
        navigate(`/contacts/${res.data.contact._id}`);
        return;
      }

      if (card?.contactId?._id) {
        const res = await contactsApi.update(card.contactId._id, {
          ...payload,
          cardId: id,
          verificationStatus,
        });
        toast.success(
          verificationStatus === 'approved' ? 'Contact approved and saved' : 'Draft updated'
        );
        navigate(`/contacts/${res.data.contact._id}`);
        return;
      }

      const res = await contactsApi.create({
        ...payload,
        cardId: id,
        verificationStatus,
        checkDuplicates: !forceCreate,
        forceCreate,
      });
      toast.success(
        verificationStatus === 'approved' ? 'Contact approved and saved' : 'Saved as draft'
      );
      setPendingSave(null);
      setDuplicates([]);
      navigate(`/contacts/${res.data.contact._id}`);
    } catch (err) {
      if (err.code === 'DUPLICATE_CONTACT_DETECTED' && err.details?.duplicates) {
        setPendingSave({ payload, verificationStatus });
        setDuplicates(err.details.duplicates);
      } else {
        toast.error(err.message || 'Failed to save contact');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading card review..." />;

  if (error || !card) {
    return (
      <div className="card">
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          {error || 'Visiting card not found'}
        </div>
        <Link to="/upload" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Uploads
        </Link>
      </div>
    );
  }

  const initialFormData = card.contactId || card.extractionResult || {};
  const uncertainFields = card.extractionResult?.uncertainFields || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 className="page-title">Review & Approve Contact</h1>
            <StatusBadge status={card.processingStatus} />
          </div>
          <p className="page-subtitle">
            Verify extracted fields against the original card image before saving to your directory
            {card.modelUsed ? ` • Model: ${card.modelUsed}` : ''}
          </p>
        </div>

        <Link to="/upload" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Uploads
        </Link>
      </div>

      {card.processingStatus === 'Failed' && (
        <div className="alert alert-error" style={{ marginBottom: 20 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Extraction failed:</strong> {card.errorMessage || 'Unknown error'}. Your
            original card image is safely preserved—you can click{' '}
            <strong>Reprocess with Gemini</strong> or enter contact details manually below.
          </div>
        </div>
      )}

      {['Pending', 'Processing'].includes(card.processingStatus) && (
        <div className="alert alert-info" style={{ marginBottom: 20 }}>
          <span>
            Gemini is currently analyzing this visiting card image. This page will update
            automatically when extraction completes.
          </span>
        </div>
      )}

      <div className="review-layout">
        <ImageViewer card={card} onReplaceImage={handleReplaceImage} replacing={replacing} />

        <ContactForm
          initialData={initialFormData}
          uncertainFields={uncertainFields}
          mode="review"
          submitting={submitting}
          reprocessing={reprocessing}
          onApprove={(payload) => persistContact(payload, 'approved')}
          onSaveDraft={(payload) => persistContact(payload, 'draft')}
          onReprocess={handleReprocess}
          onCancel={() => navigate('/upload')}
        />
      </div>

      <DuplicateModal
        open={Boolean(pendingSave)}
        duplicates={duplicates}
        submitting={submitting}
        onSaveAsNew={() =>
          persistContact(pendingSave.payload, pendingSave.verificationStatus, { forceCreate: true })
        }
        onUpdateExisting={(existingId) =>
          persistContact(pendingSave.payload, pendingSave.verificationStatus, {
            updateId: existingId,
          })
        }
        onCancel={() => {
          setPendingSave(null);
          setDuplicates([]);
        }}
      />
    </div>
  );
}
