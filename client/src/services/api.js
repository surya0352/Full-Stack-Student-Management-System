const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.'
  }));

  if (!response.ok) {
    const err = new Error(payload.message || 'Request failed');
    err.status = response.status;
    err.errors = payload.errors || [];
    err.code = payload.code;
    throw err;
  }

  return payload;
}

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export const studentApi = {
  health() {
    return request('/health');
  },

  list(params) {
    return request(`/students${toQueryString(params)}`);
  },

  stats() {
    return request('/students/stats');
  },

  getById(id) {
    return request(`/students/${id}`);
  },

  create(data) {
    return request('/students', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  update(id, data) {
    return request(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  remove(id) {
    return request(`/students/${id}`, {
      method: 'DELETE'
    });
  },

  getExportUrl(params) {
    return `${API_BASE}/students/export${toQueryString(params)}`;
  }
};
