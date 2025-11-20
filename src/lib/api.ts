import axios from 'axios';

const API_URL = 'http://localhost:4000'; // Adjust based on your setup

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  login: (data: any) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export const deployments = {
  list: () => api.get('/deployments'),
  get: (subdomain: string) => api.get(`/deployments/${subdomain}`),
  deploy: (data: any) => api.post('/deploy', data),
  stop: (subdomain: string) => api.post(`/deployments/${subdomain}/stop`),
  start: (subdomain: string) => api.post(`/deployments/${subdomain}/start`),
  delete: (subdomain: string) => api.delete(`/deployments/${subdomain}`),
  logs: (subdomain: string) => api.get(`/deployments/${subdomain}/logs`),
};

