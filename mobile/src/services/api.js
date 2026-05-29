import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.error || err.message || 'Network error';
    return Promise.reject(new Error(message));
  }
);

// Auth
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password) => api.post('/auth/register', { email, password }),
  me: () => api.get('/auth/me')
};

// Traders
export const tradersAPI = {
  list: (params) => api.get('/traders', { params }),
  get: (id) => api.get(`/traders/${id}`),
  positions: (id) => api.get(`/traders/${id}/positions`)
};

// Signals
export const signalsAPI = {
  list: (params) => api.get('/signals', { params }),
  summary: () => api.get('/signals/summary'),
  get: (id) => api.get(`/signals/${id}`),
  execute: (data) => api.post('/signals/execute', data)
};

// Portfolio
export const portfolioAPI = {
  get: () => api.get('/portfolio'),
  performance: (period) => api.get('/portfolio/performance', { params: { period } })
};

// Market
export const marketAPI = {
  prices: () => api.get('/market/prices'),
  price: (symbol) => api.get(`/market/prices/${symbol}`),
  candles: (symbol, period, limit) => api.get(`/market/candles/${symbol}`, { params: { period, limit } })
};

export default api;
