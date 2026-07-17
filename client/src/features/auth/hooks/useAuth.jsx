import { useState } from "react";
import { AuthService } from "../services/AuthService";

export function useAuth() {
  const [step, setStep] = useState("LOGIN"); // "LOGIN" | "REGISTER" | "OTP"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const toggleAuthMode = () => {
    setError(null);
    setStep((prev) => (prev === "LOGIN" ? "REGISTER" : "LOGIN"));
  };

  const handleLoginSubmit = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await AuthService.login(email, password);
      console.log("Logged in successfully:", data);
      // Process JWT token / redirect to main platform route here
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
      console.log("Registration successful, redirecting to verification stage");
      setStep("OTP"); // Safely shift into OTP view stage
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (otpCode) => {
    setLoading(true);
    setError(null);
    try {
      // Add your service endpoint matching logic here:
      // await AuthService.verifyOtp(otpCode);
      console.log("OTP Verified! Bootstrapping layout workspace...");
      setStep("LOGIN"); // or auto-login matching requirements
    } catch (err) {
      setError(err.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  return {
    step,
    setStep,
    loading,
    error,
    toggleAuthMode,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleOtpSubmit,
  };
}