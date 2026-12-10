import api from './api';

export const savedService = {
  getSaved: () => api.get('/saved').then((r) => r.data.data),
  toggleSave: (itemId) => api.post(`/saved/${itemId}`).then((r) => r.data.data),
};
