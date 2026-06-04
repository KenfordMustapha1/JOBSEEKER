import React, { useCallback, useEffect, useState } from 'react';
import { adminRegistrationApi } from '../../api';

const STATUS_FILTERS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'denied', label: 'Denied' },
  { value: 'all', label: 'All' },
];

function fullName(reg) {
  const p = reg.personal;
  return [p.firstName, p.middleName, p.surname, p.suffix].filter(Boolean).join(' ');
}

function DetailSection({ title, children }) {
  return (
    <section className="detail-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function DetailRow({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="detail-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function AdminRegistrations() {
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [list, setList] = useState([]);
  const [stats, setStats] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [denialReason, setDenialReason] = useState('');
  const [adminForm, setAdminForm] = useState({
    referredTo: [],
    referredToOther: '',
    assessorName: '',
    assessorDate: new Date().toISOString().slice(0, 10),
  });
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [listData, statsData] = await Promise.all([
        adminRegistrationApi.list({ status: filter, search }),
        adminRegistrationApi.stats(),
      ]);
      setList(listData.registrations);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      load();
    }, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const openDetail = async (id) => {
    setError('');
    try {
      const data = await adminRegistrationApi.get(id);
      setSelected(data.registration);
      setDenialReason('');
      setAdminForm({
        referredTo: data.registration.adminReview?.referredTo || [],
        referredToOther: data.registration.adminReview?.referredToOther || '',
        assessorName: data.registration.adminReview?.assessorName || '',
        assessorDate:
          data.registration.adminReview?.assessorDate ||
          new Date().toISOString().slice(0, 10),
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleReferred = (key) => {
    setAdminForm((f) => ({
      ...f,
      referredTo: f.referredTo.includes(key)
        ? f.referredTo.filter((x) => x !== key)
        : [...f.referredTo, key],
    }));
  };

  const handleReview = async (status) => {
    if (!selected) return;
    if (status === 'denied' && !denialReason.trim()) {
      setError('Please enter a reason for denial.');
      return;
    }
    setActionLoading(true);
    setError('');
    try {
      await adminRegistrationApi.review(selected._id, {
        status,
        denialReason,
        adminReview: adminForm,
      });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !list.length) {
    return <p className="empty-state">Loading applications…</p>;
  }

  return (
    <div className="admin-registrations">
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {stats && (
        <div className="stats-grid stats-grid-compact">
          <div className="stat-card stat-card-warn">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.approved}</span>
            <span className="stat-label">Approved</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.denied}</span>
            <span className="stat-label">Denied</span>
          </div>
        </div>
      )}

      <div className="applications-toolbar">
        <input
          type="search"
          className="form-input applications-search"
          placeholder="Search name, email, barangay…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search applications"
        />
      </div>

      <div className="filter-tabs">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={`filter-tab ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={`admin-reg-layout ${selected ? 'has-detail' : ''}`}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Email</th>
                <th>Submitted</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((reg) => (
                <tr
                  key={reg._id}
                  className={selected?._id === reg._id ? 'row-selected' : ''}
                >
                  <td>{fullName(reg)}</td>
                  <td>{reg.personal?.email || reg.user?.email}</td>
                  <td>{new Date(reg.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`reg-status status-${reg.status}`}>{reg.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => openDetail(reg._id)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <p className="empty-state">No applications in this category.</p>
          )}
        </div>

        {selected && (
          <aside className="reg-detail-panel panel">
            <div className="detail-header">
              <h2>{fullName(selected)}</h2>
              <button
                type="button"
                className="btn-text"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <p className="detail-meta">
              Submitted {new Date(selected.createdAt).toLocaleString()} ·{' '}
              <span className={`reg-status status-${selected.status}`}>{selected.status}</span>
            </p>

            <DetailSection title="Personal">
              <dl className="detail-dl">
                <DetailRow label="Full name" value={fullName(selected)} />
                <DetailRow label="Date of birth" value={selected.personal.dateOfBirth} />
                <DetailRow label="Sex" value={selected.personal.sex} />
                <DetailRow label="Civil status" value={selected.personal.civilStatus} />
                <DetailRow label="Contact" value={selected.personal.contactNumbers} />
                <DetailRow label="Email" value={selected.personal.email} />
              </dl>
            </DetailSection>

            <DetailSection title="Employment">
              <dl className="detail-dl">
                <DetailRow label="Status" value={selected.employment?.status} />
                {selected.employment?.status === 'unemployed' && (
                  <DetailRow
                    label="Looking (months)"
                    value={selected.employment.unemployedMonths}
                  />
                )}
              </dl>
            </DetailSection>

            <DetailSection title="Job preference">
              <dl className="detail-dl">
                <DetailRow label="Work type" value={selected.jobPreference?.workType} />
                <DetailRow
                  label="Occupations"
                  value={selected.jobPreference?.occupations?.filter(Boolean).join(', ')}
                />
              </dl>
            </DetailSection>

            {selected.status === 'pending' && (
              <fieldset className="form-section admin-only-section">
                <legend>Admin — DOLE/PESO use only</legend>
                <p className="field-hint">Referred to (check all that apply)</p>
                <div className="checkbox-grid cols-2">
                  {[
                    ['spes', 'SPES'],
                    ['gip', 'GIP'],
                    ['tupad', 'TUPAD'],
                    ['jobstart', 'JobStart'],
                    ['dileep', 'DILEEP'],
                    ['tesda', 'TESDA Training'],
                    ['others', 'Others'],
                  ].map(([key, label]) => (
                    <label key={key} className="checkbox-pill">
                      <input
                        type="checkbox"
                        checked={adminForm.referredTo.includes(key)}
                        onChange={() => toggleReferred(key)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                {adminForm.referredTo.includes('others') && (
                  <input
                    className="form-input"
                    placeholder="Specify other referral"
                    value={adminForm.referredToOther}
                    onChange={(e) =>
                      setAdminForm((f) => ({ ...f, referredToOther: e.target.value }))
                    }
                  />
                )}
                <div className="form-grid-2" style={{ marginTop: '1rem' }}>
                  <div className="form-field">
                    <label>Assessor (printed name)</label>
                    <input
                      className="form-input"
                      value={adminForm.assessorName}
                      onChange={(e) =>
                        setAdminForm((f) => ({ ...f, assessorName: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={adminForm.assessorDate}
                      onChange={(e) =>
                        setAdminForm((f) => ({ ...f, assessorDate: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="form-field" style={{ marginTop: '1rem' }}>
                  <label>Reason for denial (required if denying)</label>
                  <textarea
                    className="form-input"
                    rows={2}
                    value={denialReason}
                    onChange={(e) => setDenialReason(e.target.value)}
                    placeholder="Explain why the application is denied…"
                  />
                </div>
                <div className="review-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={actionLoading}
                    onClick={() => handleReview('approved')}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={actionLoading}
                    onClick={() => handleReview('denied')}
                  >
                    Deny
                  </button>
                </div>
              </fieldset>
            )}

            {selected.status === 'denied' && selected.adminReview?.denialReason && (
              <div className="alert alert-error">
                Denial reason: {selected.adminReview.denialReason}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
