import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

export const authAPI = {
  status: () => api.get('/auth/status').then(r => r.data), // note: auth routes are at /auth not /api/auth
};

// override for auth routes
const authBase = axios.create({ baseURL: '/', withCredentials: true });
export const getAuthStatus = () => authBase.get('/auth/status').then(r => r.data);

export const leadsAPI = {
  getAll: () => api.get('/leads').then(r => r.data),
  getOne: (id) => api.get(`/leads/${id}`).then(r => r.data),
  updateStatus: (id, status) => api.patch(`/leads/${id}/status`, { status }).then(r => r.data),
};

export const emailAPI = {
  send: (data) => api.post('/email/send', data).then(r => r.data),
  history: (email) => api.get(`/email/history/${encodeURIComponent(email)}`).then(r => r.data),
};

export const messagingAPI = {
  sendWhatsApp: (data) => api.post('/messaging/whatsapp', data).then(r => r.data),
  sendSMS: (data) => api.post('/messaging/sms', data).then(r => r.data),
};

export const aiAPI = {
  draft: (data) => api.post('/ai/draft', data).then(r => r.data),
  nextAction: (data) => api.post('/ai/next-action', data).then(r => r.data),
  buildQueue: (data) => api.post('/ai/build-queue', data).then(r => r.data),
};

export const automationAPI = {
  getQueue: () => api.get('/automation/queue').then(r => r.data),
  getSettings: () => api.get('/automation/settings').then(r => r.data),
  updateSettings: (data) => api.put('/automation/settings', data).then(r => r.data),
  runQueue: (data) => api.post('/automation/run', data).then(r => r.data),
  updateQueueItem: (id, data) => api.patch(`/automation/queue/${id}`, data).then(r => r.data),
};

export const apolloAPI = {
  getDecisionMakers: (company, domain) => api.get('/apollo/decision-makers', { params: { company, domain } }).then(r => r.data),
};
