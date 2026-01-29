import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Change this to your API URL (use your Vercel deployment or local network IP)
const API_URL = 'https://tailor-app-nextjs.vercel.app/api';
// For local development, use your computer's IP: 'http://192.168.1.X:3000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
  signup: (username: string, name: string, password: string) =>
    api.post('/auth/signup', { username, name, password }),
  logout: () => api.post('/auth/logout'),
};

export const shopAPI = {
  getShop: () => api.get('/shop'),
  createShop: (shopName: string) => api.post('/shop', { shopName }),
};

export const customerAPI = {
  getCustomers: () => api.get('/customers'),
  createCustomer: (name: string, mobile: string) =>
    api.post('/customers', { name, mobile }),
};

export const orderAPI = {
  getOrders: () => api.get('/orders'),
  getOrder: (id: number) => api.get(`/orders/${id}`),
  createOrder: (data: any) => api.post('/orders', data),
  updateOrder: (id: number, data: any) => api.put(`/orders/${id}`, data),
  deleteOrder: (id: number) => api.delete(`/orders/${id}`),
};

export const clothTypesAPI = {
  getClothTypes: () => api.get('/cloth-types'),
};

export default api;
