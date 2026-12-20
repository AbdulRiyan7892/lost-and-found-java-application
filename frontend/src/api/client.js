const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function getToken() {
  return localStorage.getItem('mce_lf_token');
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: isFormData || !options.body
      ? options.body
      : typeof options.body === 'string'
        ? options.body
        : JSON.stringify(options.body),
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const message = data?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.fields = data?.fields;
    throw error;
  }

  return data;
}

export const api = {
  register: (payload) =>
    apiRequest('/api/register', { method: 'POST', body: payload }),

  login: (payload) =>
    apiRequest('/api/login', { method: 'POST', body: payload }),

  getProfile: () =>
    apiRequest('/api/profile'),

  updateProfile: (payload) =>
    apiRequest('/api/profile', { method: 'PUT', body: payload }),

  getStats: () =>
    apiRequest('/api/stats'),

  getItems: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value && value !== 'all') searchParams.set(key, value);
    });
    const qs = searchParams.toString();
    return apiRequest(`/api/items${qs ? `?${qs}` : ''}`);
  },

  getMyItems: () =>
    apiRequest('/api/items/mine'),

  createItem: (formData) =>
    apiRequest('/api/items', { method: 'POST', body: formData }),

  updateItemStatus: (id, status) =>
    apiRequest(`/api/items/${id}/status`, { method: 'PATCH', body: { status } }),

  deleteItem: (id) =>
    apiRequest(`/api/items/${id}`, { method: 'DELETE' }),
};

export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  return `${API_BASE}${imageUrl}`;
}
