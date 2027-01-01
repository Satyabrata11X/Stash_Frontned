import axios from 'axios';
import { clearStoredAuth, getStoredToken, isTokenExpired } from '../utils/authStorage';

// In development, use relative URLs so Vite proxies /api -> VITE_API_BASE_URL without CORS issues.
// In production, call VITE_API_BASE_URL directly (no localhost fallback hardcoded in production bundles).
const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const baseURL = import.meta.env.DEV ? '' : configuredBaseUrl;

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

const PUBLIC_AUTH_PATHS = ['/api/v1/users/login', '/api/v1/users/register'];

function isPublicAuthRequest(url = '') {
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

api.interceptors.request.use(
  (config) => {
    if (!isPublicAuthRequest(config.url)) {
      const token = getStoredToken();
      if (token) {
        if (isTokenExpired(token)) {
          clearStoredAuth();
          if (typeof unauthorizedHandler === 'function') {
            unauthorizedHandler('Your session has expired. Please log in again.');
          }
          const cancelError = new axios.CanceledError('JWT token expired');
          return Promise.reject(cancelError);
        }
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';

    // Do not force-logout on login/register failures or password verification errors
    const isPasswordChange = url.includes('/api/v1/users/me/password');
    if (status === 401 && !isPublicAuthRequest(url) && !isPasswordChange) {
      clearStoredAuth();
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler('Your session is no longer valid. Please sign in again.');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
