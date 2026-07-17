import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { ENV } from '../config/env.config';


export const publicAPI = axios.create({
  baseURL: ENV.BASE_URL,
  timeout: ENV.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Still needed if login/refresh sets cookies
});

// 1. Create the instance configured with your environment base URL
const protectedAPI = axios.create({
  baseURL: ENV.BASE_URL,
  timeout: ENV.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Crucial: Instructs the browser to send your secure HttpOnly cookies automatically
});

// 2. Request Interceptor: Grabs the access token from Zustand state before the call goes out
protectedAPI.interceptors.request.use(
  (config) => {
    // Read the token straight out of your global Zustand store
    const token = useAuthStore.getState().accessToken; 
    
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 3. Response Interceptor: Catches 401s, handles token rotation, and retries the request
protectedAPI.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if the error is 401 and we haven't already attempted to retry this specific request
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Fire a refresh request. Your refresh cookie is attached automatically by the browser!
        const response = await axios.post(
          `${ENV.BASE_URL}/v1/auth/refresh`, 
          {}, 
          { withCredentials: true }
        );

        const { accessToken: newAccessToken } = response.data;

        // Save the brand new access token into your global Zustand store
        useAuthStore.getState().setAccessToken(newAccessToken);

        // Update the authorization header of the original failed request with the new token
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        
        // Execute the original request again with the updated header
        return protectedAPI(originalRequest);
      } catch (refreshError) {
        // Refresh token failed or expired too -> Wipe Zustand state clean and boot to login
        useAuthStore.getState().clearAuth();
        window.location.href = '/login'; 
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default protectedAPI;