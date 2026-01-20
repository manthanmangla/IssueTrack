import axios, { AxiosError } from 'axios';
import { getToken, clearToken } from '../services/auth.service';

export const axiosInstance = axios.create({
  baseURL: 'http://localhost:3000',
  withCredentials: false,
});

// Request interceptor: Add Authorization header if token exists
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Handle errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ success: false; error: { code: string; message: string } }>) => {
    // Handle network errors (no response)
    if (!error.response) {
      const networkError = new Error(
        'Network error: Unable to connect to the server. Please check your internet connection and try again.'
      );
      return Promise.reject(networkError);
    }

    // Handle 401: Clear token and redirect to login
    if (error.response.status === 401) {
      clearToken();
      // Only redirect if we're not already on login/register page
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
      const authError = new Error('Your session has expired. Please log in again.');
      return Promise.reject(authError);
    }

    // Handle 403: Permission denied
    if (error.response.status === 403) {
      const permissionError = new Error(
        error.response?.data?.error?.message || 'You do not have permission to perform this action.'
      );
      return Promise.reject(permissionError);
    }

    // Handle 404: Not found
    if (error.response.status === 404) {
      const notFoundError = new Error(
        error.response?.data?.error?.message || 'The requested resource was not found.'
      );
      return Promise.reject(notFoundError);
    }

    // Handle 500: Server error
    if (error.response.status >= 500) {
      const serverError = new Error(
        'Server error: Something went wrong on our end. Please try again later.'
      );
      return Promise.reject(serverError);
    }

    // Extract error message from backend response
    const errorMessage =
      error.response?.data?.error?.message ||
      error.message ||
      'An unexpected error occurred. Please try again.';

    // Create a new error with the message
    const customError = new Error(errorMessage);
    return Promise.reject(customError);
  }
);


