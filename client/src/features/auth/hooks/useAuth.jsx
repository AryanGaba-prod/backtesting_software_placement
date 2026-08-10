import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthService } from "../services/AuthService";
import { customToast } from "../../../toast/toastService";
import { useAuthStore } from "../../../store/authStore";
import { MESSAGES } from "../../../constants/toastMessage";

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);

  const emailFromUrl =
    searchParams.get("email") || sessionStorage.getItem("auth_email") || "";
  const purposeFromUrl =
    searchParams.get("purpose") || sessionStorage.getItem("auth_purpose") || "";
  // resetToken/location.state removed entirely — the reset session now
  // lives in an httpOnly cookie set by the backend, never touched by JS.

  const saveAuthParams = (email, purpose) => {
    if (email) sessionStorage.setItem("auth_email", email);
    if (purpose) sessionStorage.setItem("auth_purpose", purpose);
  };

  const clearAuthParams = () => {
    sessionStorage.removeItem("auth_email");
    sessionStorage.removeItem("auth_purpose");
  };

  const handleLoginSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await AuthService.login(data);
      const token = response?.data?.accessToken || response?.accessToken;
      setAccessToken(token);

      customToast(MESSAGES.AUTH.LOGIN_SUCCESS, "success");
      navigate("/dashboard");
    } catch (err) {
      const responseData = err?.response?.data;

      if (responseData?.step === "OTP") {
        const email = responseData.email || data.email;
        saveAuthParams(email, "signup");
        customToast(responseData.message || MESSAGES.AUTH.VERIFY_EMAIL, "info");
        navigate(
          `/verify-otp?email=${encodeURIComponent(email)}&purpose=signup`,
          { replace: true },
        );
      } else {
        customToast(
          responseData?.message || MESSAGES.GENERIC.INVALID_CREDENTIALS,
          "error",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (data) => {
    setLoading(true);
    try {
      await AuthService.register(data);
      saveAuthParams(data.email, "signup");
      customToast(MESSAGES.AUTH.REGISTER_SUCCESS, "success");
      navigate(
        `/verify-otp?email=${encodeURIComponent(data.email)}&purpose=signup`,
        { replace: true },
      );
    } catch (err) {
      customToast(
        err?.response?.data?.message ||
          MESSAGES.AUTH.REGISTER_FAILED,
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (data) => {
    setLoading(true);
    try {
      await AuthService.forgotPassword({ email: data.email });
      saveAuthParams(data.email, "password_reset");
      customToast(
        MESSAGES.AUTH.RESET_CODE_SENT,
        "info",
      );
      navigate(
        `/verify-otp?email=${encodeURIComponent(data.email)}&purpose=password_reset`,
        { replace: true },
      );
    } catch (err) {
      customToast(
        err?.response?.data?.message || MESSAGES.AUTH.RESET_CODE_FAILED,
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (formData) => {
    setLoading(true);
    try {
      if (purposeFromUrl === "email_change") {
        // Dedicated, authenticated endpoint — no email in the body,
        // backend resolves everything via req.user.id + pending_email.
        const res = await AuthService.verifyEmail({ otp: formData.otp });

        clearAuthParams();
        customToast(
          res?.data?.message ||
            MESSAGES.AUTH.EMAIL_CHANGE_SUCCESS,
          "success",
        );
        navigate("/profile", { replace: true });
        return;
      }

      // Existing shared flow for signup / password_reset
      const payload = {
        email: formData.email || emailFromUrl,
        otp: formData.otp,
        purpose: purposeFromUrl,
      };

      const res = await AuthService.verifyOtp(payload);

      if (purposeFromUrl === "password_reset") {
        clearAuthParams();
        customToast(
          res?.data?.message ||
            MESSAGES.AUTH.RESET_OTP_VERIFIED,
          "success",
        );
        navigate("/reset-password", { replace: true });
      } else {
        const token = res?.data?.accessToken || res?.accessToken;
        if (token) setAccessToken(token);

        customToast(
          res?.data?.message || MESSAGES.AUTH.ACCOUNT_VERIFIED,
          "success",
        );
        clearAuthParams();
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      customToast(
        err?.response?.data?.message ||
          MESSAGES.AUTH.OTP_INVALID,
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  // const handleResendOtp = async () => {
  //   try {
  //     const response = await AuthService.resendOtp({
  //       email: emailFromUrl,
  //       purpose: purposeFromUrl,
  //     });

  //     const message =
  //       response?.data?.message ||
  //       response?.message ||
  //       "A new code has been sent.";
  //     const remaining = response?.data?.remainingOtp ?? response?.remainingOtp;

  //     const toastText =
  //       typeof remaining === "number"
  //         ? `${message} (${remaining} attempt${remaining !== 1 ? "s" : ""} left today)`
  //         : message;

  //     customToast(toastText, "info");
  //     return response;
  //   } catch (err) {
  //     customToast(
  //       err?.response?.data?.message ||
  //         "Failed to resend code. Please try again later.",
  //       "error",
  //     );
  //     throw err;
  //   }
  // };

  const handleResendOtp = async () => {
    try {
      let response;

      if (purposeFromUrl === "email_change") {
        // No email in the body — backend resolves pending_email via the auth token
        response = await AuthService.resendEmailChangeOtp();
      } else {
        response = await AuthService.resendOtp({
          email: emailFromUrl,
          purpose: purposeFromUrl,
        });
      }

      const message =
        response?.data?.message ||
        response?.message ||
        "A new code has been sent.";
      const remaining = response?.data?.remainingOtp ?? response?.remainingOtp;

      const toastText =
        typeof remaining === "number"
          ? `${message} (${remaining} attempt${remaining !== 1 ? "s" : ""} left today)`
          : message;

      customToast(toastText, "info");
      return response;
    } catch (err) {
      customToast(
        err?.response?.data?.message ||
          MESSAGES.AUTH.RESEND_CODE_FAILED,
        "error",
      );
      throw err;
    }
  };

  const handleResetPasswordSubmit = async (data) => {
    setLoading(true);
    try {
      // No resetToken in the payload — the cookie authenticates this
      // request automatically, as long as axios sends withCredentials.
      await AuthService.resetPassword({ newPassword: data.newPassword });
      customToast(
        MESSAGES.AUTH.RESET_PASSWORD_SUCCESS,
        "success",
      );
      navigate("/login", { replace: true });
    } catch (err) {
      customToast(
        err?.response?.data?.message || MESSAGES.AUTH.PASSWORD_RESET_FAILED,
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const checkResetSession = async () => {
    try {
      const res = await AuthService.checkResetSession();
      return !!res?.valid; // fixed — res IS the { status, valid } object already
    } catch (err) {
      return false;
    }
  };

  const handleRequestEmailChange = async (data) => {
    setLoading(true);
    try {
      const res = await AuthService.requestEmailChange(data);
      customToast(
        res?.data?.message || MESSAGES.AUTH.NEW_EMAIL_VERIFICATION_CODE_SENT,
        "info",
      );
      saveAuthParams(data.newEmail, "email_change");
      navigate(
        `/verify-otp?email=${encodeURIComponent(data.newEmail)}&purpose=email_change`,
        { replace: true },
      );
      return res;
    } catch (err) {
      customToast(
        err?.response?.data?.message || MESSAGES.AUTH.RESEND_CODE_FAILED,
        "error",
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // const handleVerifyEmailChangeOtp = async (data) => {
  //   setLoading(true);
  //   try {
  //     const res = await AuthService.verifyEmailChange(data); // fixed: verifyEmail → verifyEmailChange
  //     customToast(
  //       res?.data?.message ||
  //         "Email address updated successfully! You've been logged out of all other devices.",
  //       "success",
  //     );
  //     return res;
  //   } catch (err) {
  //     customToast(
  //       err?.response?.data?.message || "Failed to verify email change code.",
  //       "error",
  //     );
  //     throw err;
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleChangePasswordSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      };
      const res = await AuthService.changePassword(payload); // also fixed typo: chnagePassword → changePassword

      customToast(
        res?.data?.message ||
          MESSAGES.AUTH.PASSWORD_CHANGE_SUCCESS,
        "success",
      );

      // No logout, no redirect — the current session stays valid,
      // matching the backend's behavior of only killing OTHER sessions.
      return res;
    } catch (err) {
      customToast(
        err?.response?.data?.message || MESSAGES.AUTH.PASSWORD_CHANGE_FAILED,
        "error",
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    registeredEmail: emailFromUrl,
    otpPurpose: purposeFromUrl,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleForgotPasswordSubmit,
    handleOtpSubmit,
    handleResendOtp,
    handleResetPasswordSubmit,
    checkResetSession,
    handleRequestEmailChange,
    handleChangePasswordSubmit,
  };
}
