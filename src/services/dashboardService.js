import api from './api';

export const dashboardService = {
  getListerStats: () => api.get('/lister/stats').then((r) => r.data.data),
  getAdminStats: () => api.get('/admin/stats').then((r) => r.data.data),
  listUsers: (params) => api.get('/users', { params }).then((r) => r.data),
  updateUserRole: (id, role) => api.patch(`/users/${id}/role`, { role }).then((r) => r.data.data),
  updateUserStatus: (id, isActive) =>
    api.patch(`/users/${id}/status`, { isActive }).then((r) => r.data.data),
  listAdminListings: (params) => api.get('/admin/listings', { params }).then((r) => r.data.data),
  moderateListing: (id, action) =>
    api.patch(`/admin/listings/${id}/moderate`, { action }).then((r) => r.data.data),
  listDisputes: (params) => api.get('/admin/disputes', { params }).then((r) => r.data.data),
  resolveDispute: (id, payload) =>
    api.patch(`/admin/disputes/${id}`, payload).then((r) => r.data.data),
  createCategory: (payload) => api.post('/categories', payload).then((r) => r.data.data),
  deleteCategory: (id) => api.delete(`/categories/${id}`).then((r) => r.data.data),
};
