import React, { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api';
import AdminRegistrations from '../components/admin/AdminRegistrations';
import AdminAnalyticsDashboard from '../components/admin/AdminAnalyticsDashboard';
import AdminReports from '../components/admin/AdminReports';

export default function Admin() {
  const [tab, setTab] = useState('analytics');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const [statsData, usersData] = await Promise.all([adminApi.stats(), adminApi.users()]);
      setStats(statsData);
      setUsers(usersData.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRole = async (id, role) => {
    setActionId(id);
    try {
      await adminApi.updateRole(id, role);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleStatus = async (id, isActive) => {
    setActionId(id);
    try {
      await adminApi.updateStatus(id, isActive);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  if (loading && tab === 'users') {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading administration console…</p>
      </div>
    );
  }

  return (
    <div className="page admin-page">
      <div className="page-header">
        <h1>Administration console</h1>
        <p className="page-lead">Validate jobseeker applications and manage portal users</p>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${tab === 'analytics' ? 'active' : ''}`}
          onClick={() => setTab('analytics')}
        >
          Analytics dashboard
        </button>
        <button
          type="button"
          className={`admin-tab ${tab === 'registrations' ? 'active' : ''}`}
          onClick={() => setTab('registrations')}
        >
          Jobseeker applications
          {stats?.pendingRegistrations > 0 && (
            <span className="tab-badge">{stats.pendingRegistrations}</span>
          )}
        </button>
        <button
          type="button"
          className={`admin-tab ${tab === 'reports' ? 'active' : ''}`}
          onClick={() => setTab('reports')}
        >
          Reports
        </button>
        <button
          type="button"
          className={`admin-tab ${tab === 'users' ? 'active' : ''}`}
          onClick={() => setTab('users')}
        >
          User registry
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {tab === 'analytics' && <AdminAnalyticsDashboard />}

      {tab === 'registrations' && <AdminRegistrations />}

      {tab === 'reports' && <AdminReports />}

      {tab === 'users' && stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total users</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.citizens}</span>
            <span className="stat-label">Citizens</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.officials}</span>
            <span className="stat-label">Officials</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.admins}</span>
            <span className="stat-label">Administrators</span>
          </div>
          <div className="stat-card stat-card-accent">
            <span className="stat-value">{stats.active}</span>
            <span className="stat-label">Active accounts</span>
          </div>
        </div>
      )}

      {tab === 'users' && (
      <section className="panel admin-table-panel">
        <h2>User registry</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className={!u.isActive ? 'row-inactive' : ''}>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.department || '—'}</td>
                  <td>
                    <select
                      value={u.role}
                      disabled={actionId === u._id}
                      onChange={(e) => handleRole(u._id, e.target.value)}
                      aria-label={`Role for ${u.fullName}`}
                    >
                      <option value="citizen">Citizen</option>
                      <option value="official">Official</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <span className={u.isActive ? 'status-active' : 'status-inactive'}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      disabled={actionId === u._id}
                      onClick={() => handleStatus(u._id, !u.isActive)}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p className="empty-state">No users registered yet.</p>}
        </div>
      </section>
      )}

      <p className="admin-disclaimer">
        All administrative actions are logged for compliance and audit purposes.
      </p>
    </div>
  );
}
