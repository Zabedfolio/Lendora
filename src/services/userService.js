import api from './api';

export const userService = {
  getPublicProfile: (id) => api.get(`/users/${id}`).then((r) => r.data.data),
  updateProfile: (id, payload) => api.put(`/users/${id}`, payload).then((r) => r.data.data),
};
