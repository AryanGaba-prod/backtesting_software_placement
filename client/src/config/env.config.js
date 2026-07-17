// Read the variables from Vite's environment helper
const baseUrl = import.meta.env.VITE_API_BASE_URL;
const timeout = Number(import.meta.env.VITE_APP_TIMEOUT) || 10000;

if (!baseUrl && import.meta.env.DEV) {
  console.error("⚠️ CRITICAL ERROR: VITE_API_BASE_URL is missing in your .env file!");
}

export const ENV = {
  BASE_URL: baseUrl || 'http://localhost:5000', // fallback for safety
  TIMEOUT: timeout,
  IS_DEV: import.meta.env.DEV,
};