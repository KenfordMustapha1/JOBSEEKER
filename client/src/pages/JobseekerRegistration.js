import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { registrationApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { StepIndicator } from '../components/jobseeker/FormFields';
import { FORM_STEPS, createInitialFormState } from '../components/jobseeker/initialFormState';
import { STEP_COMPONENTS } from '../components/jobseeker/RegistrationSteps';

function validateStep(stepIndex, form) {
  const p = form.personal;
  if (stepIndex === 0) {
    if (!p.surname?.trim()) return 'Surname is required.';
    if (!p.firstName?.trim()) return 'First name is required.';
    if (!p.dateOfBirth) return 'Date of birth is required.';
    if (!p.sex) return 'Please select sex.';
    if (!p.civilStatus) return 'Please select civil status.';
    if (!p.contactNumbers?.trim()) return 'Contact number is required.';
    if (!p.email?.trim()) return 'Email is required.';
  }
  if (stepIndex === 2 && !form.employment.status) {
    return 'Please select employment status (employed or unemployed).';
  }
  if (stepIndex === 6) {
    if (!form.certification.agreed) return 'You must agree to the certification.';
    if (!form.certification.signatureName?.trim()) return 'Printed name (signature) is required.';
  }
  return null;
}

const statusLabels = {
  pending: { text: 'Pending review', class: 'status-pending' },
  approved: { text: 'Approved', class: 'status-approved' },
  denied: { text: 'Denied', class: 'status-denied' },
};

export default function JobseekerRegistration() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => createInitialFormState(user?.email || ''));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [existing, setExisting] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  useEffect(() => {
    registrationApi
      .mine()
      .then((data) => setExisting(data.registrations || []))
      .catch(() => {})
      .finally(() => setLoadingList(false));
  }, [success]);

  const pending = existing.find((r) => r.status === 'pending');
  const latest = existing[0];

  const StepComponent = STEP_COMPONENTS[step];

  const goNext = () => {
    const err = validateStep(step, form);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStep((s) => Math.min(s + 1, FORM_STEPS.length - 1));
  };

  const goBack = () => {
    setError('');
    setStep((s) => Math.max(s - 1, 0));
  };

  const handleSubmit = async () => {
    const err = validateStep(6, form);
    if (err) {
      setError(err);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await registrationApi.submit(form);
      setSuccess(true);
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingList) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading…</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="page registration-page">
        <div className="success-card panel">
          <h1>Application submitted</h1>
          <p>
            Your DOLE jobseeker registration has been sent to the administrator for validation.
            You will be notified once it is reviewed.
          </p>
          <div className="success-actions">
            <Link to="/dashboard" className="btn btn-primary">
              Back to portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (pending) {
    return (
      <div className="page registration-page">
        <div className="page-header">
          <h1>DOLE jobseeker registration</h1>
          <p className="page-lead">Department of Labor and Employment — Registration Form</p>
        </div>
        <div className="panel status-panel">
          <span className={`reg-status ${statusLabels.pending.class}`}>
            {statusLabels.pending.text}
          </span>
          <p>
            You already submitted an application on{' '}
            {new Date(pending.createdAt).toLocaleDateString()}. An administrator is reviewing it.
          </p>
          <Link to="/dashboard" className="btn btn-secondary">
            Return to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page registration-page">
      <div className="page-header">
        <h1>DOLE jobseeker registration</h1>
        <p className="page-lead">
          Official registration form — fill out all sections. Use &quot;NA&quot; where not
          applicable.
        </p>
      </div>

      {latest && latest.status !== 'pending' && (
        <div className={`alert ${latest.status === 'approved' ? 'alert-success' : 'alert-error'}`}>
          Previous application:{' '}
          <strong className={statusLabels[latest.status]?.class}>
            {statusLabels[latest.status]?.text}
          </strong>
          {latest.status === 'denied' && latest.adminReview?.denialReason && (
            <span> — {latest.adminReview.denialReason}</span>
          )}
          {latest.status === 'denied' && (
            <span> You may submit a new application below.</span>
          )}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="registration-layout panel">
        <StepIndicator steps={FORM_STEPS} current={step} />
        <div className="registration-form-body">
          <h2 className="step-title">{FORM_STEPS[step].title}</h2>
          <StepComponent form={form} setForm={setForm} />
          <div className="form-nav">
            {step > 0 && (
              <button type="button" className="btn btn-outline" onClick={goBack}>
                Back
              </button>
            )}
            <div className="form-nav-spacer" />
            {step < FORM_STEPS.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={goNext}>
                Continue
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={submitting}
                onClick={handleSubmit}
              >
                {submitting ? 'Submitting…' : 'Submit application'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
