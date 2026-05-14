import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add auth token to all requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, logout
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    if (response.data.token) {
      await AsyncStorage.setItem('auth_token', response.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: async () => {
    await api.post('/logout');
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('user');
  },

  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },
};

export const productService = {
  getProducts: async (locationId, searchQuery = '') => {
    const response = await api.get('/products', {
      params: { location_id: locationId, search: searchQuery },
    });
    return response.data;
  },

  getProductVariants: async (productId) => {
    const response = await api.get(`/products/${productId}/variants`);
    return response.data;
  },

  getLocationStock: async (locationId, variantId) => {
    const response = await api.get('/stocks', {
      params: { location_id: locationId, variant_id: variantId },
    });
    return response.data;
  },

  getLocationStocks: async (locationId) => {
    const response = await api.get('/stocks', {
      params: { location_id: locationId },
    });
    return response.data;
  },
};

export const saleService = {
  createSale: async (saleData) => {
    const response = await api.post('/sales', saleData);
    return response.data;
  },

  getSales: async (locationId) => {
    const response = await api.get('/sales', {
      params: { location_id: locationId },
    });
    return response.data;
  },

  getSaleDetails: async (saleId) => {
    const response = await api.get(`/sales/${saleId}`);
    return response.data;
  },

  getSaleSummary: async (locationId, dateFrom, dateTo) => {
    const response = await api.get('/sales/summary', {
      params: { location_id: locationId, from: dateFrom, to: dateTo },
    });
    return response.data;
  },
};

export const locationService = {
  getLocations: async () => {
    const response = await api.get('/locations');
    return response.data;
  },

  getLocationDetails: async (locationId) => {
    const response = await api.get(`/locations/${locationId}`);
    return response.data;
  },
};

export default api;
