import axios, { AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('evip_token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('evip_token');
        localStorage.removeItem('evip_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: object) => api.put('/auth/profile', data),
  listUsers: () => api.get('/auth/users'),
  updateUser: (id: string, data: object) => api.put(`/auth/users/${id}`, data),
};

// Vendors
export const vendorApi = {
  getAll: (params?: object) => api.get('/vendors', { params }),
  getById: (id: string) => api.get(`/vendors/${id}`),
  create: (data: object) => api.post('/vendors', data),
  update: (id: string, data: object) => api.put(`/vendors/${id}`, data),
  delete: (id: string) => api.delete(`/vendors/${id}`),
  rate: (id: string, rating: number) => api.post(`/vendors/${id}/rate`, { rating }),
  uploadPortfolio: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post(`/vendors/${id}/portfolio`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Events
export const eventApi = {
  getAll: (params?: object) => api.get('/events', { params }),
  getById: (id: string) => api.get(`/events/${id}`),
  create: (data: object) => api.post('/events', data),
  update: (id: string, data: object) => api.put(`/events/${id}`, data),
  delete: (id: string) => api.delete(`/events/${id}`),
  addVendor: (eventId: string, data: object) => api.post(`/events/${eventId}/vendors`, data),
  removeVendor: (eventId: string, vendorId: string) => api.delete(`/events/${eventId}/vendors/${vendorId}`),
};

// Dashboard
export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

// Reports
export const reportApi = {
  getVendorPerformance: (params?: object) => api.get('/reports/vendor-performance', { params }),
  getEventCosts: (params?: object) => api.get('/reports/event-costs', { params }),
  getProfitLoss: (params?: object) => api.get('/reports/profit-loss', { params }),
  export: (params: { type: string; format: string; startDate?: string; endDate?: string }) =>
    api.get('/reports/export', { params, responseType: 'blob' }),
};

export default api;
