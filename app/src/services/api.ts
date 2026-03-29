import axios, { type AxiosInstance, type AxiosError } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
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

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (data: { name: string; email: string; phone: string; password: string; role?: string }) =>
    api.post('/auth/register', data),
  
  registerRider: (data: { name: string; email: string; phone: string; password: string; vehicle: any }) =>
    api.post('/auth/rider/register', data),
  
  getMe: () => api.get('/auth/me'),
  
  updateProfile: (data: { name?: string; phone?: string; avatar?: string }) =>
    api.put('/auth/update-profile', data),
  
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/change-password', data),
  
  logout: () => api.post('/auth/logout'),
};

// User APIs
export const userAPI = {
  getAddresses: () => api.get('/users/addresses'),
  addAddress: (data: any) => api.post('/users/addresses', data),
  updateAddress: (id: string, data: any) => api.put(`/users/addresses/${id}`, data),
  deleteAddress: (id: string) => api.delete(`/users/addresses/${id}`),
  
  getFavorites: () => api.get('/users/favorites'),
  addFavorite: (restaurantId: string) => api.post(`/users/favorites/${restaurantId}`),
  removeFavorite: (restaurantId: string) => api.delete(`/users/favorites/${restaurantId}`),
  
  getOrders: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/users/orders', { params }),
  
  getCart: () => api.get('/users/cart'),
  addToCart: (data: any) => api.post('/users/cart', data),
  updateCartItem: (itemId: string, data: { quantity: number }) =>
    api.put(`/users/cart/${itemId}`, data),
  removeCartItem: (itemId: string) => api.delete(`/users/cart/${itemId}`),
  clearCart: () => api.delete('/users/cart'),
  
  getReviews: () => api.get('/users/reviews'),
};

// Restaurant APIs
export const restaurantAPI = {
  getAll: (params?: any) => api.get('/restaurants', { params }),
  getById: (id: string) => api.get(`/restaurants/${id}`),
  create: (data: any) => api.post('/restaurants', data),
  update: (id: string, data: any) => api.put(`/restaurants/${id}`, data),
  
  getMenu: (id: string, params?: any) => api.get(`/restaurants/${id}/menu`, { params }),
  getOrders: (id: string, params?: any) => api.get(`/restaurants/${id}/orders`, { params }),
  getAnalytics: (id: string, params?: any) => api.get(`/restaurants/${id}/analytics`, { params }),
  updateStatus: (id: string, isActive: boolean) => api.put(`/restaurants/${id}/status`, { isActive }),
};

// Food APIs
export const foodAPI = {
  getAll: (params?: any) => api.get('/foods', { params }),
  getById: (id: string) => api.get(`/foods/${id}`),
  create: (data: any) => api.post('/foods', data),
  update: (id: string, data: any) => api.put(`/foods/${id}`, data),
  delete: (id: string) => api.delete(`/foods/${id}`),
  getPopular: (limit?: number) => api.get('/foods/popular/all', { params: { limit } }),
  getRecommended: (limit?: number) => api.get('/foods/recommended/all', { params: { limit } }),
};

// Order APIs
export const orderAPI = {
  create: (data: any) => api.post('/orders', data),
  getById: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, data: { status: string; description?: string }) =>
    api.put(`/orders/${id}/status`, data),
  cancel: (id: string, reason: string) => api.post(`/orders/${id}/cancel`, { reason }),
  rate: (id: string, data: { food: number; delivery: number; comment?: string }) =>
    api.post(`/orders/${id}/rate`, data),
  track: (id: string) => api.get(`/orders/${id}/track`),
};

// Rider APIs
export const riderAPI = {
  getProfile: () => api.get('/riders/profile'),
  updateProfile: (data: any) => api.put('/riders/profile', data),
  updateStatus: (status: string) => api.put('/riders/status', { status }),
  updateLocation: (lat: number, lng: number) => api.put('/riders/location', { lat, lng }),
  
  getOrders: (params?: any) => api.get('/riders/orders', { params }),
  getAvailableOrders: (params?: any) => api.get('/riders/available-orders', { params }),
  acceptOrder: (orderId: string) => api.put(`/riders/orders/${orderId}/accept`),
  updateOrderStatus: (orderId: string, status: string) =>
    api.put(`/riders/orders/${orderId}/status`, { status }),
  
  getEarnings: (params?: any) => api.get('/riders/earnings', { params }),
  getStats: () => api.get('/riders/stats'),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
  
  getRestaurants: (params?: any) => api.get('/admin/restaurants', { params }),
  approveRestaurant: (id: string, status: string) =>
    api.put(`/admin/restaurants/${id}/approve`, { status }),
  
  getRiders: (params?: any) => api.get('/admin/riders', { params }),
  verifyRider: (id: string, verificationStatus: string) =>
    api.put(`/admin/riders/${id}/verify`, { verificationStatus }),
  
  getOrders: (params?: any) => api.get('/admin/orders', { params }),
  getAnalytics: (params?: any) => api.get('/admin/analytics', { params }),
  
  createCategory: (data: any) => api.post('/admin/categories', data),
  updateCategory: (id: string, data: any) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),
};

// Review APIs
export const reviewAPI = {
  getAll: (params?: any) => api.get('/reviews', { params }),
  create: (data: any) => api.post('/reviews', data),
  update: (id: string, data: any) => api.put(`/reviews/${id}`, data),
  delete: (id: string) => api.delete(`/reviews/${id}`),
  like: (id: string) => api.post(`/reviews/${id}/like`),
  reply: (id: string, text: string) => api.post(`/reviews/${id}/reply`, { text }),
};

// Category APIs
export const categoryAPI = {
  getAll: (params?: any) => api.get('/categories', { params }),
  getBySlug: (slug: string) => api.get(`/categories/${slug}`),
  getSubcategories: (id: string) => api.get(`/categories/${id}/subcategories`),
};

// Upload APIs
export const uploadAPI = {
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadImages: (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    return api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (publicId: string) => api.delete(`/upload/image/${publicId}`),
};

// Payment APIs
export const paymentAPI = {
  createIntent: (orderId: string) => api.post('/payments/create-intent', { orderId }),
  confirm: (orderId: string, paymentIntentId: string) =>
    api.post('/payments/confirm', { orderId, paymentIntentId }),
};

export default api;
