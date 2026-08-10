import protectedAPI, { publicAPI } from '../../../api/baseClient'; 
import { AUTH_ENDPOINTS } from './authEndpoints';

export const AuthService = {

  login: async ({email,password}) => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.LOGIN, { email, password });
    return response.data;
  },
  

  register: async ({username, email, password}) => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.REGISTER, { username, email, password });
    return response.data; 
  },

  verifyOtp: async ({email, otp,purpose}) => {

    const response = await publicAPI.post(AUTH_ENDPOINTS.VERIFY_OTP, { email, otp ,purpose},{ withCredentials: true });
    return response.data; 
  },

  logout: async () => {
    const response = await protectedAPI.post(AUTH_ENDPOINTS.LOGOUT);
    return response.data;
  },

  resendOtp: async ({email,purpose}) => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.RESEND_OTP,{email,purpose});
    return response.data;
  },
  forgotPassword: async ({email}) => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.FORGOT_PASSWORD,{ email });
    return response.data;
  },
  resetPassword: async (data) => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.RESET_PASSWORD,data,{ withCredentials: true });
    return response.data;
  },
  checkResetSession: async () => {
    const response = await publicAPI.get(AUTH_ENDPOINTS.CHECK_SESSION,{ withCredentials: true });
    return response.data;
  },
  requestEmailChange: async (data) => {
    const response = await protectedAPI.post(AUTH_ENDPOINTS.REQUEST_EMAIL_CHANGE,data,{ withCredentials: true });
    return response.data;
  },
  verifyEmail: async (data) => {
    const response = await protectedAPI.post(AUTH_ENDPOINTS.VERIFY_EMAIL_CHANGE,data,{ withCredentials: true });
    return response.data;
  },
  changePassword: async (data) => {
    const response = await protectedAPI.post(AUTH_ENDPOINTS.CHANGE_PASSWORD,data,{ withCredentials: true });
    return response.data;
  },
  resendEmailChangeOtp: async () => {
    const response = await protectedAPI.post(AUTH_ENDPOINTS.EMAIL_RESEND_OTP,{},{ withCredentials: true });
    return response.data;
  },
  refresh: async () => {
    const response = await publicAPI.post(AUTH_ENDPOINTS.REFRESH_JWT,{},{ withCredentials: true });
    return response.data;
  },

};