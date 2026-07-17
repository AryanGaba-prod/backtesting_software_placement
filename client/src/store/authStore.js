import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  accessToken: null, // The initial state

  // Action to save/update the token in state
  setAccessToken: (token) => set({ accessToken: token }),

  // Action to clear the token on logout
  clearAuth: () => set({ accessToken: null }),
}));