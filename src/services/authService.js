import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  betterAuthExchange: (token) =>
    api.post('/auth/better-auth-exchange', { token }).then((r) => r.data.data),
  refreshToken: () => api.post('/auth/refresh-token').then((r) => r.data.data),
  logout: () => api.post('/auth/logout').then((r) => r.data.data),
  getMe: () => api.get('/auth/me').then((r) => r.data.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data.data),
  changePassword: (payload) => api.patch('/auth/change-password', payload).then((r) => r.data.data),
};
