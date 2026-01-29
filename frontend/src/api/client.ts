import axios, { AxiosError } from 'axios';
import type { ApiResponse } from '@/types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add Telegram init data to all requests
client.interceptors.request.use((config) => {
  const initData = window.Telegram?.WebApp?.initData;
  if (initData) {
    config.headers['X-Telegram-Init-Data'] = initData;
  }
  return config;
});

// Response interceptor for error handling
client.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse>) => {
    const message = error.response?.data?.error?.message || error.message || 'Произошла ошибка';
    
    // Show error via Telegram alert if available
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.showAlert(message);
    }
    
    return Promise.reject(error);
  }
);

export default client;

