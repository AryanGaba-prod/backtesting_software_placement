import { publicAPI } from '../../../api/baseClient';
import { AUTH_ENDPOINTS } from './authEndpoints';

export const authService = {
  login: async (credentials) => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.LOGIN, credentials);
    return response.data;
  },

  logout: async () => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.LOGOUT);
    return response.data;
  }
};