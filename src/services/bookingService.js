import api from './api';

export const bookingService = {
  createBooking: (payload) => api.post('/bookings', payload).then((r) => r.data.data),
  getMyBookings: (status) =>
    api.get('/bookings/my', { params: status ? { status } : {} }).then((r) => r.data.data),
  getReceivedBookings: (status) =>
    api.get('/bookings/received', { params: status ? { status } : {} }).then((r) => r.data.data),
  getBooking: (id) => api.get(`/bookings/${id}`).then((r) => r.data.data),
  updateStatus: (id, status) =>
    api.patch(`/bookings/${id}/status`, { status }).then((r) => r.data.data),
  createReview: (payload) => api.post('/reviews', payload).then((r) => r.data.data),
  createDispute: (payload) => api.post('/disputes', payload).then((r) => r.data.data),
};
