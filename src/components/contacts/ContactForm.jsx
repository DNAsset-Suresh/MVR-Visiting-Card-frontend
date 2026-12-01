import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';

export function buildContactFormDefaults(initialData = {}) {
  const addr = initialData?.address || {};
  const social = initialData?.socialLinks || {};

  const phones =
    Array.isArray(initialData?.phoneNumbers) && initialData.phoneNumbers.length > 0
      ? initialData.phoneNumbers.map((p) => ({
          number: p?.number || '',
          type: p?.type || 'unknown',
        }))
      : [{ number: '', type: 'unknown' }];

  const emails =
    Array.isArray(initialData?.emails) && initialData.emails.length > 0
      ? initialData.emails.map((e) => ({ value: typeof e === 'string' ? e : e?.value || '' }))
      : [{ value: '' }];

  const otherSocial =
    Array.isArray(social?.other) && social.other.length > 0
      ? social.other.map((s) => ({ value: typeof s === 'string' ? s : s?.value || '' }))
      : [];

  return {
    fullName: initialData?.fullName || '',
    designation: initialData?.designation || '',
    companyName: initialData?.companyName || '',
    industry: initialData?.industry || '',
    phoneNumbers: phones,
    emails,
    website: initialData?.website || '',
    address: {
      street: addr.street || '',
      area: addr.area || '',
      city: addr.city || '',
      district: addr.district || '',
      state: addr.state || '',
      country: addr.country || '',
      pinCode: addr.pinCode || '',
    },
    socialLinks: {
      linkedin: social.linkedin || '',
      facebook: social.facebook || '',
      instagram: social.instagram || '',
      other: otherSocial,
    },
    qrCodeData: initialData?.qrCodeData || '',
    notes: initialData?.notes || '',
  };
}

export function normalizeFormPayload(values, uncertainFields = []) {
  return {
    fullName: (values.fullName || '').trim(),
    designation: (values.designation || '').trim(),
    companyName: (values.companyName || '').trim(),
    industry: (values.industry || '').trim(),
    phoneNumbers: (values.phoneNumbers || [])
      .map((p) => ({
        number: (p.number || '').trim(),
        type: p.type || 'unknown',
      }))
      .filter((p) => p.number.length > 0),
    emails: (values.emails || [])
      .map((e) => (e.value || '').trim())
      .filter(Boolean),
    website: (values.website || '').trim(),
    address: {
      street: (values.address?.street || '').trim(),
      area: (values.address?.area || '').trim(),
      city: (values.address?.city || '').trim(),
      district: (values.address?.district || '').trim(),
      state: (values.address?.state || '').trim(),
      country: (values.address?.country || '').trim(),
      pinCode: (values.address?.pinCode || '').trim(),
    },
    socialLinks: {
      linkedin: (values.socialLinks?.linkedin || '').trim(),
      facebook: (values.socialLinks?.facebook || '').trim(),
      instagram: (values.socialLinks?.instagram || '').trim(),
      other: (values.socialLinks?.other || [])
        .map((s) => (s.value || '').trim())
        .filter(Boolean),
    },
    qrCodeData: (values.qrCodeData || '').trim(),
    notes: (values.notes || '').trim(),
    uncertainFields,
  };
}

export function ContactForm({
  initialData,
  uncertainFields = [],
  mode = 'review', // 'review' | 'edit' | 'create'
  submitting = false,
  reprocessing = false,
  onApprove,
  onSaveDraft,
  onReprocess,
  onCancel,
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: buildContactFormDefaults(initialData),
  });

  useEffect(() => {
    reset(buildContactFormDefaults(initialData));
  }, [initialData, reset]);

  const phoneArray = useFieldArray({ control, name: 'phoneNumbers' });
  const emailArray = useFieldArray({ control, name: 'emails' });
  const otherSocialArray = useFieldArray({ control, name: 'socialLinks.other' });

  const uncertainSet = new Set((uncertainFields || []).map((f) => String(f).toLowerCase()));
  const isUncertain = (fieldKey) =>
    uncertainSet.has(fieldKey.toLowerCase()) ||
    [...uncertainSet].some((u) => u.includes(fieldKey.toLowerCase()));

  const renderLabel = (label, fieldKey) => (
    <label className="form-label" htmlFor={`field-${fieldKey}`}>
      <span>{label}</span>
      {isUncertain(fieldKey) && (
        <span className="uncertain-tag">
          <AlertCircle size={12} /> Uncertain
        </span>
      )}
    </label>
  );

  const validateAndSubmit = (callback) =>
    handleSubmit((values) => {
      clearErrors('root');
      const payload = normalizeFormPayload(values, uncertainFields);
      const hasIdentifier = Boolean(
        payload.fullName ||
          payload.companyName ||
          payload.phoneNumbers.length > 0 ||
          payload.emails.length > 0
      );
      if (!hasIdentifier) {
        setError('root', {
          type: 'manual',
          message:
            'Please provide at least one identifier (full name, phone number, email address, or company name).',
        });
        return;
      }
      callback(payload);
    });

  return (
    <form className="card" noValidate>
      {uncertainFields && uncertainFields.length > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Review recommended:</strong> Gemini flagged the following field(s) as uncertain:{' '}
            {uncertainFields.join(', ')}. Highlighted fields below should be verified before approval.
          </div>
        </div>
      )}

      {errors.root && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errors.root.message}</span>
        </div>
      )}

      <h3 style={{ marginTop: 0, marginBottom: 14, fontSize: '1rem' }}>Primary Information</h3>
      <div className="form-grid" style={{ marginBottom: 20 }}>
        <div className="form-group">
          {renderLabel('Full Name', 'fullName')}
          <input
            id="field-fullName"
            className={`input ${isUncertain('fullName') ? 'input-uncertain' : ''}`}
            placeholder="e.g. Aarav Sharma"
            {...register('fullName')}
          />
        </div>

        <div className="form-group">
          {renderLabel('Designation / Title', 'designation')}
          <input
            id="field-designation"
            className={`input ${isUncertain('designation') ? 'input-uncertain' : ''}`}
            placeholder="e.g. Senior Solutions Architect"
            {...register('designation')}
          />
        </div>

        <div className="form-group">
          {renderLabel('Company Name', 'companyName')}
          <input
            id="field-companyName"
            className={`input ${isUncertain('companyName') ? 'input-uncertain' : ''}`}
            placeholder="e.g. Acme Technologies Pvt Ltd"
            {...register('companyName')}
          />
        </div>

        <div className="form-group">
          {renderLabel('Industry', 'industry')}
          <input
            id="field-industry"
            className={`input ${isUncertain('industry') ? 'input-uncertain' : ''}`}
            placeholder="e.g. Information Technology"
            {...register('industry')}
          />
        </div>
      </div>

      <h3 style={{ marginBottom: 12, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>
          Phone Numbers{' '}
          {isUncertain('phoneNumbers') && (
            <span className="uncertain-tag">
              <AlertCircle size={12} /> Uncertain
            </span>
          )}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => phoneArray.append({ number: '', type: 'unknown' })}
        >
          <Plus size={14} /> Add Phone
        </button>
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {phoneArray.fields.map((field, index) => (
          <div key={field.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              className={`input ${isUncertain('phone') ? 'input-uncertain' : ''}`}
              placeholder="+91 98765 43210"
              aria-label={`Phone number ${index + 1}`}
              {...register(`phoneNumbers.${index}.number`)}
            />
            <select
              className="select"
              style={{ maxWidth: 150 }}
              aria-label={`Phone type ${index + 1}`}
              {...register(`phoneNumbers.${index}.type`)}
            >
              <option value="mobile">Mobile</option>
              <option value="office">Office</option>
              <option value="alternative">Alternative</option>
              <option value="fax">Fax</option>
              <option value="unknown">Unknown</option>
            </select>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => phoneArray.remove(index)}
              aria-label={`Remove phone ${index + 1}`}
            >
              <Trash2 size={16} color="var(--danger)" />
            </button>
          </div>
        ))}
      </div>

      <h3 style={{ marginBottom: 12, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>
          Email Addresses & Website{' '}
          {isUncertain('emails') && (
            <span className="uncertain-tag">
              <AlertCircle size={12} /> Uncertain
            </span>
          )}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => emailArray.append({ value: '' })}
        >
          <Plus size={14} /> Add Email
        </button>
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
        {emailArray.fields.map((field, index) => (
          <div key={field.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="email"
              className={`input ${isUncertain('email') ? 'input-uncertain' : ''}`}
              placeholder="name@company.com"
              aria-label={`Email address ${index + 1}`}
              {...register(`emails.${index}.value`)}
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => emailArray.remove(index)}
              aria-label={`Remove email ${index + 1}`}
            >
              <Trash2 size={16} color="var(--danger)" />
            </button>
          </div>
        ))}
      </div>

      <div className="form-group" style={{ marginBottom: 20 }}>
        {renderLabel('Website', 'website')}
        <input
          id="field-website"
          className={`input ${isUncertain('website') ? 'input-uncertain' : ''}`}
          placeholder="https://www.company.com"
          {...register('website')}
        />
      </div>

      <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>Address</h3>
      <div className="form-grid" style={{ marginBottom: 20 }}>
        <div className="form-group full-width">
          {renderLabel('Street Address', 'street')}
          <input
            id="field-street"
            className={`input ${isUncertain('street') ? 'input-uncertain' : ''}`}
            {...register('address.street')}
          />
        </div>
        <div className="form-group">
          {renderLabel('Area / Locality', 'area')}
          <input
            id="field-area"
            className={`input ${isUncertain('area') ? 'input-uncertain' : ''}`}
            {...register('address.area')}
          />
        </div>
        <div className="form-group">
          {renderLabel('City', 'city')}
          <input
            id="field-city"
            className={`input ${isUncertain('city') ? 'input-uncertain' : ''}`}
            {...register('address.city')}
          />
        </div>
        <div className="form-group">
          {renderLabel('District', 'district')}
          <input
            id="field-district"
            className={`input ${isUncertain('district') ? 'input-uncertain' : ''}`}
            {...register('address.district')}
          />
        </div>
        <div className="form-group">
          {renderLabel('State', 'state')}
          <input
            id="field-state"
            className={`input ${isUncertain('state') ? 'input-uncertain' : ''}`}
            {...register('address.state')}
          />
        </div>
        <div className="form-group">
          {renderLabel('Country', 'country')}
          <input
            id="field-country"
            className={`input ${isUncertain('country') ? 'input-uncertain' : ''}`}
            {...register('address.country')}
          />
        </div>
        <div className="form-group">
          {renderLabel('PIN / Postal Code', 'pinCode')}
          <input
            id="field-pinCode"
            className={`input ${isUncertain('pinCode') ? 'input-uncertain' : ''}`}
            {...register('address.pinCode')}
          />
        </div>
      </div>

      <h3 style={{ marginBottom: 12, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>Social Media & Additional Details</span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => otherSocialArray.append({ value: '' })}
        >
          <Plus size={14} /> Add Other Link
        </button>
      </h3>
      <div className="form-grid" style={{ marginBottom: 20 }}>
        <div className="form-group">
          {renderLabel('LinkedIn', 'linkedin')}
          <input id="field-linkedin" className="input" {...register('socialLinks.linkedin')} />
        </div>
        <div className="form-group">
          {renderLabel('Facebook', 'facebook')}
          <input id="field-facebook" className="input" {...register('socialLinks.facebook')} />
        </div>
        <div className="form-group">
          {renderLabel('Instagram', 'instagram')}
          <input id="field-instagram" className="input" {...register('socialLinks.instagram')} />
        </div>
        <div className="form-group">
          {renderLabel('QR Code Data', 'qrCodeData')}
          <input id="field-qrCodeData" className="input" {...register('qrCodeData')} />
        </div>

        {otherSocialArray.fields.map((field, index) => (
          <div key={field.id} className="form-group full-width" style={{ flexDirection: 'row', gap: 8 }}>
            <input
              className="input"
              placeholder="Other social URL or handle"
              {...register(`socialLinks.other.${index}.value`)}
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => otherSocialArray.remove(index)}
              aria-label={`Remove other link ${index + 1}`}
            >
              <Trash2 size={16} color="var(--danger)" />
            </button>
          </div>
        ))}

        <div className="form-group full-width">
          {renderLabel('Notes', 'notes')}
          <textarea id="field-notes" className="textarea" rows={3} {...register('notes')} />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          paddingTop: 16,
          borderTop: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          {onCancel && (
            <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
          )}
          {onReprocess && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onReprocess}
              disabled={reprocessing || submitting}
            >
              <RefreshCw size={16} />
              {reprocessing ? 'Reprocessing...' : 'Reprocess with Gemini'}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {onSaveDraft && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={validateAndSubmit(onSaveDraft)}
              disabled={submitting || reprocessing}
            >
              <Save size={16} />
              Save as Draft
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={validateAndSubmit(onApprove)}
            disabled={submitting || reprocessing}
          >
            <CheckCircle size={16} />
            {submitting
              ? 'Saving...'
              : mode === 'edit'
              ? 'Save Changes'
              : 'Approve and Save'}
          </button>
        </div>
      </div>
    </form>
  );
}
