import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { contactsApi } from '../api/endpoints';
import { useToast } from '../context/ToastContext';
import { ContactForm } from '../components/contacts/ContactForm';
import { DuplicateModal } from '../components/contacts/DuplicateModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function ContactFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [duplicates, setDuplicates] = useState([]);

  useEffect(() => {
    if (!isEdit) return;
    contactsApi
      .getById(id)
      .then((res) => setContact(res.data.contact))
      .catch((err) => toast.error(err.message || 'Failed to load contact'))
      .finally(() => setLoading(false));
  }, [id, isEdit, toast]);

  const handleSave = async (payload, { forceCreate = false, updateId = null } = {}) => {
    setSubmitting(true);
    try {
      if (updateId) {
        const res = await contactsApi.update(updateId, payload);
        toast.success('Existing contact updated');
        navigate(`/contacts/${res.data.contact._id}`);
        return;
      }

      if (isEdit) {
        const res = await contactsApi.update(id, payload);
        toast.success('Contact updated');
        navigate(`/contacts/${res.data.contact._id}`);
        return;
      }

      const res = await contactsApi.create({
        ...payload,
        verificationStatus: 'approved',
        checkDuplicates: !forceCreate,
        forceCreate,
      });
      toast.success('Contact created');
      navigate(`/contacts/${res.data.contact._id}`);
    } catch (err) {
      if (err.code === 'DUPLICATE_CONTACT_DETECTED' && err.details?.duplicates) {
        setPendingPayload(payload);
        setDuplicates(err.details.duplicates);
      } else {
        toast.error(err.message || 'Failed to save contact');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading contact..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Contact' : 'Add Contact Manually'}</h1>
          <p className="page-subtitle">
            {isEdit
              ? 'Update contact information in MongoDB'
              : 'Create a contact record manually without uploading an image'}
          </p>
        </div>

        <Link to={isEdit ? `/contacts/${id}` : '/contacts'} className="btn btn-secondary">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>

      <ContactForm
        initialData={contact || {}}
        mode={isEdit ? 'edit' : 'create'}
        submitting={submitting}
        onApprove={(payload) => handleSave(payload)}
        onCancel={() => navigate(isEdit ? `/contacts/${id}` : '/contacts')}
      />

      <DuplicateModal
        open={Boolean(pendingPayload)}
        duplicates={duplicates}
        submitting={submitting}
        onSaveAsNew={() => handleSave(pendingPayload, { forceCreate: true })}
        onUpdateExisting={(existingId) => handleSave(pendingPayload, { updateId: existingId })}
        onCancel={() => {
          setPendingPayload(null);
          setDuplicates([]);
        }}
      />
    </div>
  );
}
