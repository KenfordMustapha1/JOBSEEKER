import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registrationApi } from '../api';

const roleLabels = {
  citizen: 'Citizen',
  official: 'Government Official',
  admin: 'Administrator',
};

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [registration, setRegistration] = useState(null);

  useEffect(() => {
    if (isAdmin) return;
    registrationApi
      .mine()
      .then((data) => setRegistration(data.registrations?.[0] || null))
      .catch(() => {});
  }, [isAdmin]);

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <h1>Welcome, {user.fullName}</h1>
        <p className="page-lead">Your secure government services dashboard</p>
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <h2>Account overview</h2>
          <dl className="info-list">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <span className={`badge badge-${user.role}`}>{roleLabels[user.role]}</span>
              </dd>
            </div>
            {user.department && (
              <div>
                <dt>Department</dt>
                <dd>{user.department}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="panel panel-highlight">
          <h2>DOLE jobseeker registration</h2>
          <p>Apply using the official DOLE registration form (Form 1). Your application is sent to an administrator for validation.</p>
          {registration && (
            <p className="reg-status-line">
              Latest application:{' '}
              <span className={`reg-status status-${registration.status}`}>
                {registration.status}
              </span>
            </p>
          )}
          <Link to="/jobseeker-registration" className="btn btn-primary">
            {registration?.status === 'pending'
              ? 'View application status'
              : registration?.status === 'approved'
                ? 'View approved application'
                : 'Apply for jobseeker registration'}
          </Link>
        </section>

        {isAdmin && (
          <section className="panel panel-highlight">
            <h2>Administrator access</h2>
            <p>You have elevated privileges to manage portal users and system settings.</p>
            <Link to="/admin" className="btn btn-secondary">
              Open administration console
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
