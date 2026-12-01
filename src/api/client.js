import axios from 'axios';

const rawBase = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');
export const API_BASE_URL =
  rawBase === '/api' || rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 60000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    let message =
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected network error occurred';

    if (status === 405 && API_BASE_URL === '/api' && import.meta.env.PROD) {
      message =
        'Backend API URL is not configured. Set VITE_API_BASE_URL in Vercel Environment Variables and redeploy.';
    }

    const enriched = new Error(message);
    enriched.status = status;
    enriched.code = error?.response?.data?.code;
    enriched.details = error?.response?.data?.details;
    enriched.raw = error?.response?.data;
    return Promise.reject(enriched);
  }
);
