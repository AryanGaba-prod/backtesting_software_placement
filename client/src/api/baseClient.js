import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { ENV } from '../config/env.config';
import { customToast } from "../toast/toastService";
import { MESSAGES } from '../constants/toastMessage';

export const publicAPI = axios.create({
  baseURL: ENV.BASE_URL,
  timeout: ENV.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // this is needed for login/refresh sets cookies
});


const protectedAPI = axios.create({
  baseURL: ENV.BASE_URL,
  timeout: ENV.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // this is used to send the http only cookie to the server automatically
});


protectedAPI.interceptors.request.use(
  (config) => {

    // Reading the token from the zustand store to check if user is authenticated or not
    const token = useAuthStore.getState().accessToken; 
    
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);


protectedAPI.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // we will only retry once using refresh api 
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // call the refresh api and if token exists it will attach to the http only cookie
        const response = await axios.post(
          `${ENV.BASE_URL}/v1/auth/refresh`, 
          {}, 
          { withCredentials: true }
        );

        const { accessToken: newAccessToken } = response.data;

        // Saving the brand new access token into our global Zustand store
        useAuthStore.getState().setAccessToken(newAccessToken);

        // Updating the authorization header of the original failed request with the new token
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        
        // executing the protected request again with new token
        return protectedAPI(originalRequest);
      } catch (refreshError) {
        customToast(MESSAGES.GENERIC.SESSION_EXPIRED, "error");
        useAuthStore.getState().clearAuth();
        window.location.href = '/login'; 
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default protectedAPI;