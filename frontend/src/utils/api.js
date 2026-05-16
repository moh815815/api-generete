const API_BASE = import.meta.env.VITE_API_URL || '/api'

let tokenGetter = null

export function setTokenGetter(fn) {
  tokenGetter = fn
}

async function request(endpoint, options = {}) {
  const token = tokenGetter ? tokenGetter() : null
  const headers = { 'Content-Type': 'application/json', ...options.headers }

  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers })
  const data = await res.json()

  if (!res.ok) throw new Error(data.error || 'حدث خطأ في الاتصال')

  return data.data
}

export const api = {
  auth: {
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  },
  user: {
    get: () => request('/user'),
  },
  endpoints: {
    list: () => request('/endpoints'),
    create: (body) => request('/endpoints', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/endpoints/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/endpoints/${id}`, { method: 'DELETE' }),
    test: (id) => request(`/endpoints/${id}/test`),
  },
  keys: {
    list: () => request('/keys'),
    create: (body) => request('/keys', { method: 'POST', body: JSON.stringify(body) }),
    delete: (id) => request(`/keys/${id}`, { method: 'DELETE' }),
  },
  subscription: {
    get: () => request('/subscription'),
    checkout: (body) => request('/subscription/checkout', { method: 'POST', body: JSON.stringify(body) }),
    confirmPayment: (id) => request(`/payments/confirm/${id}`, { method: 'POST' }),
  },
  plans: {
    list: () => request('/plans'),
  },
  analytics: {
    get: (days) => request(`/analytics${days ? `?days=${days}` : ''}`),
  },
  dashboard: {
    stats: () => request('/dashboard/stats'),
  },
  gateways: {
    list: () => request('/gateways'),
  },
  payments: {
    create: (body) => request('/payments', { method: 'POST', body: JSON.stringify(body) }),
    confirm: (id) => request(`/payments/${id}/confirm`, { method: 'POST' }),
    history: () => request('/payments/history'),
  },
  invoices: {
    list: () => request('/invoices'),
  },
  webhooks: {
    list: () => request('/webhooks'),
    create: (body) => request('/webhooks', { method: 'POST', body: JSON.stringify(body) }),
    delete: (id) => request(`/webhooks/${id}`, { method: 'DELETE' }),
    test: (id) => request(`/webhooks/${id}/test`, { method: 'POST' }),
    logs: (id) => request(`/webhooks/${id}/logs`),
  },
  company: {
    settings: (method, body) => request('/company/settings', { method, body: body ? JSON.stringify(body) : undefined }),
    generateApiKey: () => request('/company/api-key', { method: 'POST' }),
    bulkApis: (endpoints) => request('/company/bulk-apis', { method: 'POST', body: JSON.stringify({ endpoints }) }),
  },
  admin: {
    dashboard: () => request('/admin/dashboard'),
    users: (params) => request(`/admin/users?${new URLSearchParams(params || {})}`),
    userDetail: (id) => request(`/admin/users/${id}`),
    toggleUser: (id, isActive) => request(`/admin/users/${id}/toggle`, { method: 'POST', body: JSON.stringify({ is_active: isActive }) }),
    updateRole: (id, role) => request(`/admin/users/${id}/role`, { method: 'POST', body: JSON.stringify({ role }) }),
    payments: (params) => request(`/admin/payments?${new URLSearchParams(params || {})}`),
    updatePlan: (body) => request('/admin/plans', { method: 'PUT', body: JSON.stringify(body) }),
    settings: {
      get: () => request('/admin/settings'),
      update: (body) => request('/admin/settings', { method: 'POST', body: JSON.stringify(body) }),
    },
    logs: () => request('/admin/logs'),
    endpoints: (params) => request(`/admin/endpoints?${new URLSearchParams(params || {})}`),
  },
}
