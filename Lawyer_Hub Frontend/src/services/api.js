// src/services/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 and normalize errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (
          window.location.pathname !== '/login' &&
          window.location.pathname !== '/register'
        ) {
          window.location.href = '/login';
        }
      }

      // Preserve the original error structure AND add a friendly .message
      error.message = data?.message || `Request failed with status ${status}`;
      return Promise.reject(error);
    } else if (error.request) {
      error.message = 'Network error. Please check your connection and make sure the backend server is running.';
      return Promise.reject(error);
    } else {
      error.message = error.message || 'An unexpected error occurred';
      return Promise.reject(error);
    }
  }
);

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authAPI = {
  register:       (userData)    => api.post('/auth/register', userData),
  login:          (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: ()            => api.get('/auth/me'),
  logout:         ()            => Promise.resolve(),
  updateProfile:  (profileData) => api.put('/auth/profile', profileData),

  // ── Admin: user management ──────────────────────────────────────────────
  getAllUsers:  (role)     => api.get('/auth/users', role ? { params: { role } } : {}),
  createUser:  (data)     => api.post('/auth/users', data),
  updateUser:  (id, data) => api.put(`/auth/users/${id}`, data),
  deleteUser:  (id)       => api.delete(`/auth/users/${id}`),
};

export const userAPI = {
  getAll:  (role)     => api.get('/auth/users', role ? { params: { role } } : {}),
  add:     (data)     => api.post('/auth/users', data),
  update:  (id, data) => api.put(`/auth/users/${id}`, data),
  remove:  (id)       => api.delete(`/auth/users/${id}`),
};

// ── Lawyer API ────────────────────────────────────────────────────────────────
export const lawyerAPI = {
  /** Public: get verified lawyers (pass { params: { all: true } } for admin view) */
  getAll:  (config)   => api.get('/lawyers', config),
  getById: (id)       => api.get(`/lawyers/${id}`),
  /** Lawyer: get/update own profile */
  getMe:      ()       => api.get('/lawyers/me'),
  updateMe:   (data)   => api.put('/lawyers/me', data),
  /** Admin only */
  add:     (data)     => api.post('/lawyers', data),
  update:  (id, data) => api.put(`/lawyers/${id}`, data),
  remove:  (id)       => api.delete(`/lawyers/${id}`),
};

export const appointmentAPI = {
  book:       (data) => api.post('/appointments/book', data),
  getMine:    ()     => api.get('/appointments'),
  getLawyer:  ()     => api.get('/appointments/lawyer'),
};

export default api;
