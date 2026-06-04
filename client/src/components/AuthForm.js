import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function AuthForm({
  title,
  subtitle,
  fields,
  onSubmit,
  submitLabel,
  alternateText,
  alternateLink,
  alternateLabel,
}) {
  const [form, setForm] = useState(() =>
    fields.reduce((acc, f) => ({ ...acc, [f.name]: '' }), {})
  );
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {fields.map((field) => (
          <div className="form-group" key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type || 'text'}
              value={form[field.name]}
              onChange={handleChange}
              placeholder={field.placeholder}
              required={field.required}
              autoComplete={field.autoComplete}
            />
            {field.hint && <span className="field-hint">{field.hint}</span>}
          </div>
        ))}

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Please wait…' : submitLabel}
        </button>
      </form>

      <p className="auth-switch">
        {alternateText}{' '}
        <Link to={alternateLink}>{alternateLabel}</Link>
      </p>
    </div>
  );
}
