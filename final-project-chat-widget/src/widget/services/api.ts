import axios from 'axios';

const BASE_URL = process.env.VITE_SERVER_URL;

const api = axios.create({
  baseURL: BASE_URL, // dynamic server URL
  timeout: 60000, // 60s timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional interceptors
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error),
// );

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  },
);

export default api;
