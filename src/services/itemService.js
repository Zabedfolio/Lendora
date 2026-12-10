import api from './api';

export const itemService = {
  getCategories: () => api.get('/categories').then((r) => r.data.data),
  getPriceSuggestion: (params) => api.get('/items/price-suggestion', { params }).then((r) => r.data.data),
  listItems: (params) => api.get('/items', { params }).then((r) => r.data),
  getItem: (id) => api.get(`/items/${id}`).then((r) => r.data.data),
  getSimilarItems: (id) => api.get(`/items/${id}/similar`).then((r) => r.data.data),
  getMyItems: () => api.get('/items/my').then((r) => r.data.data),
  createItem: (payload) => api.post('/items', payload).then((r) => r.data.data),
  updateItem: (id, payload) => api.put(`/items/${id}`, payload).then((r) => r.data.data),
  deleteItem: (id) => api.delete(`/items/${id}`).then((r) => r.data.data),
  getAvailability: (id) => api.get(`/items/${id}/availability`).then((r) => r.data.data),
  getReviews: (id, params) => api.get(`/items/${id}/reviews`, { params }).then((r) => r.data),
  uploadImages: (id, formData) =>
    api
      .post(`/items/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data),
  deleteImage: (id, imageId) => api.delete(`/items/${id}/images/${imageId}`).then((r) => r.data.data),
  setPrimaryImage: (id, imageId) =>
    api.patch(`/items/${id}/images/${imageId}/primary`).then((r) => r.data.data),
  addBlock: (id, payload) => api.post(`/items/${id}/blocks`, payload).then((r) => r.data.data),
  deleteBlock: (id, blockId) => api.delete(`/items/${id}/blocks/${blockId}`).then((r) => r.data.data),
};
