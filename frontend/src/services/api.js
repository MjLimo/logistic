import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptor to attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 - Unauthorized (token expired)
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication endpoints
export const authService = {
  login: (email, password) =>
    api.post('/login', { email, password }),
  registerAdmin: (data) =>
    api.post('/register-admin', data),
  logout: () =>
    api.post('/logout'),
};

// Orders endpoints
export const ordersService = {
  createOrder: (data) =>
    api.post('/orders', data),
  getOrders: (page = 1, search = '') => {
    const params = { page, per_page: 15 };
    if (search) params.search = search;
    return api.get('/orders', { params });
  },
  getOrder: (id) =>
    api.get(`/orders/${id}`),
  updateOrderStatus: (id, status, current_location = null) =>
    api.patch(`/orders/${id}/status`, {
      status,
      current_location,
    }),
};

export const inquiryService = {
  submit: (data) =>
    api.post('/inquiries', data),
  getInquiries: (page = 1, search = '', status = '') => {
    const params = { page, per_page: 15 };
    if (search) params.search = search;
    if (status) params.status = status;
    return api.get('/inquiries', { params });
  },
  acknowledge: (id, note = '') =>
    api.patch(`/inquiries/${id}/acknowledge`, { note }),
};

// Tracking endpoint (public, no auth needed)
export const trackingService = {
  track: (trackingNumber) =>
    api.get(`/track/${trackingNumber}`),
};

export default api;
