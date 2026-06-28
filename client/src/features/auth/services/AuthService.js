// Simple mock functions mimicking your real async backend endpoints
export const AuthService = {
  login: async (email, password) => {
    // const response = await axios.post('/api/auth/login', { email, password });
    // return response.data;
    return new Promise((resolve) => setTimeout(() => resolve({ user: { email }, token: "mock-jwt" }), 1000));
  },
  
  register: async (name, email, password) => {
    // const response = await axios.post('/api/auth/register', { name, email, password });
    // return response.data;
    return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 1000));
  }
};