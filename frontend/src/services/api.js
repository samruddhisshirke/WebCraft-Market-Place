import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  updateProfile: (userId, data) => API.put(`/auth/profile/${userId}`, data),
};

export const projectsAPI = {
  getAll: (params) => API.get('/projects', { params }),
  getById: (id) => API.get(`/projects/${id}`),
  create: (data) => API.post('/projects', data),
  getByVendor: (vendorId) => API.get(`/projects/vendor/${vendorId}`),
  accept: (id, developerId) => API.put(`/projects/${id}/accept`, { developerId }),
  updateStatus: (id, developerId, status) => API.put(`/projects/${id}/status`, { developerId, status }),
  delete: (id, vendorId) => API.delete(`/projects/${id}`, { data: { vendorId } }),
};

export const developerAPI = {
  getProjects: (developerId) => API.get(`/developer/${developerId}/projects`),
  getProfile: (developerId) => API.get(`/developer/${developerId}/profile`),
};

export default API;