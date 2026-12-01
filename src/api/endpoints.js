import { API_BASE_URL, apiClient } from './client';

export const publicApi = {
  getStats: () => apiClient.get('/public/stats').then((r) => r.data),
};

export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  changePassword: (payload) => apiClient.put('/auth/password', payload).then((r) => r.data),
};

export const dashboardApi = {
  getStats: () => apiClient.get('/dashboard/stats').then((r) => r.data),
  getRecentContacts: (limit = 8) =>
    apiClient.get('/dashboard/recent-contacts', { params: { limit } }).then((r) => r.data),
};

export const cardsApi = {
  upload: (formData, onUploadProgress) =>
    apiClient
      .post('/cards/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),
  list: (params) => apiClient.get('/cards', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/cards/${id}`).then((r) => r.data),
  extract: (id) => apiClient.post(`/cards/${id}/extract`).then((r) => r.data),
  reprocess: (id, asyncMode = false) =>
    apiClient.post(`/cards/${id}/reprocess`, { async: asyncMode }).then((r) => r.data),
  replaceImage: (id, side, file) => {
    const fd = new FormData();
    fd.append('image', file);
    return apiClient
      .put(`/cards/${id}/image/${side}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  remove: (id) => apiClient.delete(`/cards/${id}`).then((r) => r.data),
  getImageUrl: (id, side = 'front') => `${API_BASE_URL}/cards/${id}/image/${side}`,
};

export const contactsApi = {
  list: (params) => apiClient.get('/contacts', { params }).then((r) => r.data),
  getFilters: () => apiClient.get('/contacts/filters').then((r) => r.data),
  getById: (id) => apiClient.get(`/contacts/${id}`).then((r) => r.data),
  create: (payload) => apiClient.post('/contacts', payload).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/contacts/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/contacts/${id}`).then((r) => r.data),
  restore: (id) => apiClient.post(`/contacts/${id}/restore`).then((r) => r.data),
  checkDuplicates: (payload) =>
    apiClient.post('/contacts/check-duplicates', payload).then((r) => r.data),
};

export const exportApi = {
  downloadExcel: (filters = {}) =>
    apiClient.get('/export/excel', { params: filters, responseType: 'blob' }),
  downloadCsv: (filters = {}) =>
    apiClient.get('/export/csv', { params: filters, responseType: 'blob' }),
  downloadVcf: (id) => apiClient.get(`/export/vcf/${id}`, { responseType: 'blob' }),
  downloadSelected: (payload) =>
    apiClient.post('/export/selected', payload, { responseType: 'blob' }),
};

export const activityApi = {
  list: (params) => apiClient.get('/activity', { params }).then((r) => r.data),
};

export const settingsApi = {
  get: () => apiClient.get('/settings').then((r) => r.data),
  update: (payload) => apiClient.put('/settings', payload).then((r) => r.data),
};
