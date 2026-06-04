import React from 'react';

export function Field({ label, required, hint, children, className = '' }) {
  return (
    <div className={`form-field ${className}`}>
      <label>
        {label}
        {required && <span className="required-mark"> *</span>}
      </label>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

export function TextInput({ value, onChange, type = 'text', placeholder, ...rest }) {
  return (
    <input
      type={type}
      className="form-input"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      {...rest}
    />
  );
}

export function TextArea({ value, onChange, rows = 3, placeholder, ...rest }) {
  return (
    <textarea
      className="form-input"
      rows={rows}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      {...rest}
    />
  );
}

export function CheckboxGroup({ options, value = [], onChange, columns = 2 }) {
  const toggle = (key) => {
    if (value.includes(key)) {
      onChange(value.filter((v) => v !== key));
    } else {
      onChange([...value, key]);
    }
  };

  return (
    <div className={`checkbox-grid cols-${columns}`}>
      {options.map((opt) => (
        <label key={opt.value} className="checkbox-pill">
          <input
            type="checkbox"
            checked={value.includes(opt.value)}
            onChange={() => toggle(opt.value)}
          />
          <span>{opt.label}</span>
        </label>
      ))}
    </div>
  );
}

export function RadioGroup({ name, options, value, onChange, inline }) {
  return (
    <div className={inline ? 'radio-inline' : 'radio-stack'}>
      {options.map((opt) => (
        <label key={opt.value} className="radio-pill">
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
          />
          <span>{opt.label}</span>
        </label>
      ))}
    </div>
  );
}

export function AddressFields({ address, onChange, title }) {
  const set = (key, val) => onChange({ ...address, [key]: val });

  return (
    <fieldset className="form-section">
      {title && <legend>{title}</legend>}
      <div className="form-grid-2">
        <Field label="House no. / Street">
          <TextInput value={address.houseStreet} onChange={(v) => set('houseStreet', v)} />
        </Field>
        <Field label="Village / Subdivision">
          <TextInput value={address.village} onChange={(v) => set('village', v)} />
        </Field>
        <Field label="Barangay / District">
          <TextInput value={address.barangay} onChange={(v) => set('barangay', v)} />
        </Field>
        <Field label="City / Municipality">
          <TextInput value={address.city} onChange={(v) => set('city', v)} />
        </Field>
        <Field label="Province" className="span-2">
          <TextInput value={address.province} onChange={(v) => set('province', v)} />
        </Field>
      </div>
    </fieldset>
  );
}

export function StepIndicator({ steps, current }) {
  return (
    <nav className="step-indicator" aria-label="Form progress">
      <ol>
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li
              key={step.id}
              className={`step-item ${done ? 'done' : ''} ${active ? 'active' : ''}`}
            >
              <span className="step-num">{done ? '✓' : i + 1}</span>
              <span className="step-label">{step.short}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
