const API_BASE = process.env.REACT_APP_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Request failed.');
  }
  return data;
}

export const authApi = {
  signup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  signin: (body) => request('/auth/signin', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
};

export const adminApi = {
  stats: () => request('/admin/stats'),
  users: () => request('/admin/users'),
  updateRole: (id, role) =>
    request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  updateStatus: (id, isActive) =>
    request(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
};

export const registrationApi = {
  mine: () => request('/registrations/mine'),
  get: (id) => request(`/registrations/${id}`),
  submit: (body) =>
    request('/registrations', { method: 'POST', body: JSON.stringify(body) }),
};

export const adminRegistrationApi = {
  stats: () => request('/admin/registrations/stats'),
  analytics: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v != null && v !== '') q.set(k, v);
    });
    const qs = q.toString();
    return request(`/admin/registrations/analytics${qs ? `?${qs}` : ''}`);
  },
  list: (params = {}) => {
    const q = new URLSearchParams();
    if (typeof params === 'string') {
      q.set('status', params);
    } else {
      Object.entries(params).forEach(([k, v]) => {
        if (v != null && v !== '') q.set(k, v);
      });
    }
    const qs = q.toString();
    return request(`/admin/registrations${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/admin/registrations/${id}`),
  review: (id, body) =>
    request(`/admin/registrations/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  report: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v != null && v !== '') q.set(k, v);
    });
    const qs = q.toString();
    return request(`/admin/registrations/report${qs ? `?${qs}` : ''}`);
  },
};
