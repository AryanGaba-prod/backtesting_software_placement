import { useState } from "react";
import { AuthService } from "../services/AuthService";

export function useAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const toggleAuthMode = () => {
    setIsLogin((prev) => !prev);
    setError(null);
  };

  const handleLoginSubmit = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await AuthService.login(email, password);
      console.log("Logged in successfully:", data);
      // Save your token here, redirect to dashboard, etc.
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      await AuthService.register(name, email, password);
      console.log("Registered successfully");
      setIsLogin(true); // Automatically slide user back to login view
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return {
    isLogin,
    loading,
    error,
    toggleAuthMode,
    handleLoginSubmit,
    handleRegisterSubmit,
  };
}