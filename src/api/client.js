import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  timeout: 60000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected network error occurred';
    const enriched = new Error(message);
    enriched.status = error?.response?.status;
    enriched.code = error?.response?.data?.code;
    enriched.details = error?.response?.data?.details;
    enriched.raw = error?.response?.data;
    return Promise.reject(enriched);
  }
);
