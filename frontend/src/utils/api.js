import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach token
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sl_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sl_token');
      localStorage.removeItem('sl_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:        data => api.post('/auth/register', data),
  login:           data => api.post('/auth/login', data),
  forgotPassword:  data => api.post('/auth/forgot-password', data),
  resetPassword:   data => api.post('/auth/reset-password', data),
  changePassword:  data => api.put('/auth/change-password', data),
  getMe:           ()   => api.get('/auth/me'),
  setup2FA:        ()   => api.post('/auth/setup-2fa'),
  verify2FA:       data => api.post('/auth/verify-2fa', data),
  disable2FA:      ()   => api.post('/auth/disable-2fa'),
};

// ── Users ───────────────────────────────────────────────────────────────────
export const usersAPI = {
  getMembers:     params => api.get('/users/members', { params }),
  getPending:     ()     => api.get('/users/members/pending'),
  getLibrarians:  params => api.get('/users/librarians', { params }),
  createLibrarian:data   => api.post('/users/librarians', data),
  getUser:        id     => api.get(`/users/${id}`),
  approveUser:    id     => api.put(`/users/${id}/approve`),
  suspendUser:    (id,data) => api.put(`/users/${id}/suspend`, data),
  activateUser:   id     => api.put(`/users/${id}/activate`),
  deleteUser:     id     => api.delete(`/users/${id}`),
  updateProfile:  data   => api.put('/users/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getStats:       ()     => api.get('/users/stats'),
};

// ── Books ───────────────────────────────────────────────────────────────────
export const booksAPI = {
  getBooks:        params => api.get('/books', { params }),
  getBook:         id     => api.get(`/books/${id}`),
  createBook:      data   => api.post('/books', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateBook:      (id,data) => api.put(`/books/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteBook:      id     => api.delete(`/books/${id}`),
  getStats:        ()     => api.get('/books/stats'),
  getQR:           id     => api.get(`/books/${id}/qr`),
  bulkImport:      data   => api.post('/books/bulk-import', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  rateBook:        (id,data) => api.post(`/books/${id}/rate`, data),
  getRecommendations: id  => api.get(`/books/recommendations/${id}`),
};

// ── Categories ──────────────────────────────────────────────────────────────
export const categoriesAPI = {
  getAll:   ()     => api.get('/categories'),
  create:   data   => api.post('/categories', data),
  update:   (id,data) => api.put(`/categories/${id}`, data),
  delete:   id     => api.delete(`/categories/${id}`),
};

// ── Borrows ─────────────────────────────────────────────────────────────────
export const borrowsAPI = {
  getAll:        params => api.get('/borrows', { params }),
  getOverdue:    ()     => api.get('/borrows/overdue'),
  getMemberBorrows: id  => api.get(`/borrows/member/${id}`),
  borrow:        data   => api.post('/borrows', data),
  returnBook:    (id,data) => api.put(`/borrows/${id}/return`, data),
  renew:         id     => api.put(`/borrows/${id}/renew`),
};

// ── Reservations ─────────────────────────────────────────────────────────────
export const reservationsAPI = {
  getAll:   params => api.get('/reservations', { params }),
  create:   data   => api.post('/reservations', data),
  cancel:   id     => api.put(`/reservations/${id}/cancel`),
};

// ── Fines ────────────────────────────────────────────────────────────────────
export const finesAPI = {
  getAll:          params => api.get('/fines', { params }),
  getMemberFines:  id     => api.get(`/fines/member/${id}`),
  waive:           (id,data) => api.put(`/fines/${id}/waive`, data),
};

// ── Payments ─────────────────────────────────────────────────────────────────
export const paymentsAPI = {
  getAll:     params => api.get('/payments', { params }),
  create:     data   => api.post('/payments', data),
  initiateOnline: data => api.post('/payments/initiate-online', data),
};

// ── Memberships ──────────────────────────────────────────────────────────────
export const membershipsAPI = {
  getAll:  params => api.get('/memberships', { params }),
  create:  data   => api.post('/memberships', data),
};

// ── Suppliers ─────────────────────────────────────────────────────────────────
export const suppliersAPI = {
  getAll:  ()       => api.get('/suppliers'),
  create:  data     => api.post('/suppliers', data),
  update:  (id,data)=> api.put(`/suppliers/${id}`, data),
  delete:  id       => api.delete(`/suppliers/${id}`),
};

// ── Acquisitions ──────────────────────────────────────────────────────────────
export const acquisitionsAPI = {
  getAll:  params => api.get('/acquisitions', { params }),
  create:  data   => api.post('/acquisitions', data),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsAPI = {
  getAll:       params => api.get('/notifications', { params }),
  markRead:     id     => api.put(`/notifications/${id}/read`),
  markAllRead:  ()     => api.put('/notifications/mark-all-read'),
  announce:     data   => api.post('/notifications/announce', data),
};

// ── Feedback ──────────────────────────────────────────────────────────────────
export const feedbackAPI = {
  getAll:    params => api.get('/feedback', { params }),
  create:    data   => api.post('/feedback', data),
  respond:   (id,data) => api.put(`/feedback/${id}/respond`, data),
  moderate:  (id,data) => api.put(`/feedback/${id}/moderate`, data),
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const reportsAPI = {
  getDashboard:    ()     => api.get('/reports/dashboard'),
  getMostBorrowed: ()     => api.get('/reports/most-borrowed'),
  getMonthly:      ()     => api.get('/reports/monthly-borrows'),
  getFinancial:    params => api.get('/reports/financial', { params }),
  getInventory:    ()     => api.get('/reports/inventory'),
  getActiveMembers:()     => api.get('/reports/active-members'),
  exportExcel:     type   => api.get(`/reports/export/excel?type=${type}`, { responseType: 'blob' }),
};

// ── Settings ──────────────────────────────────────────────────────────────────
export const settingsAPI = {
  getAll:   ()     => api.get('/settings'),
  updateAll:data   => api.put('/settings', data),
};

// ── Audit ──────────────────────────────────────────────────────────────────────
export const auditAPI = {
  getAll: params => api.get('/audit', { params }),
};

// ── BookCopies ──────────────────────────────────────────────────────────────────
export const copiesAPI = {
  getByBook:    id     => api.get(`/copies/book/${id}`),
  updateStatus: (id,data) => api.put(`/copies/${id}/status`, data),
};

// ── Sessions ──────────────────────────────────────────────────────────────────
export const sessionsAPI = {
  getMy:     ()     => api.get('/sessions/my'),
  getAll:    ()     => api.get('/sessions/all'),
  terminate: (uid,sid) => api.delete(`/sessions/${uid}/${sid}`),
};
