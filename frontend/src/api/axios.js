import axios from 'axios';

// API base URL is configurable via env var so the same build works locally and on Vercel.
// Local dev fallback: http://localhost:5000/api
const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
