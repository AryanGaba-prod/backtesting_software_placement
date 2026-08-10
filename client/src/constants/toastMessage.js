// constants/messages.js
export const MESSAGES = {
  AUTH: {
    LOGIN_SUCCESS: "Logged in successfully!",
    LOGIN_FAILED: "Invalid credentials",
    REGISTER_SUCCESS:
      "Registration successful! Please check your email for the OTP.",
    REGISTER_FAILED: "Registration failed. Please try again.",
    RESET_CODE_SENT: "Verification code is sent to your email",
    RESET_CODE_FAILED: "Failed to send reset code",
    OTP_VERIFIED: "Account verified and logged in successfully!",
    OTP_INVALID: "Verification failed. Please try again.",
    EMAIL_CHANGE_SUCCESS:
      "Email updated successfully! You've been logged out of all other devices.",
    RESET_OTP_VERIFIED: "Code verified. You may now reset your password.",
    ACCOUNT_VERIFIED: "Account verified and logged in successfully!",
    RESET_PASSWORD_SUCCESS:
      "Password reset successfully! Please log in with your new credentials.",
    LOGOUT_SUCCESS: "Logged out successfully.",
    VERIFY_EMAIL: "Please verify your email.",
    RESEND_CODE_FAILED: "Failed to resend code. Please try again later.",
    PASSWORD_RESET_FAILED: "Failed to reset password",
    NEW_EMAIL_VERIFICATION_CODE_SENT:
      "Verification code sent to your new email.",
    PASSWORD_CHANGE_SUCCESS:
      "Password changed successfully. You've been logged out of all other devices.",
    PASSWORD_CHANGE_FAILED: "Failed to update password.",
    SESSION_EXPIRED: "Your session expired. Please start again.",
  },
  PROFILE: {
    EMAIL_CHANGE_REQUESTED: "Verification code sent to your new email.",
    EMAIL_CHANGE_SUCCESS:
      "Email updated successfully! You've been logged out of all other devices.",
    PASSWORD_CHANGE_SUCCESS:
      "Password changed successfully. You've been logged out of all other devices.",
  },
  CONTACT: {
    TICKET_SUBMITTED:
      "Your request has been submitted. We'll get back to you soon.",
    TICKET_SUBMISSION_FAILED: "Failed to submit ticket. Please try again.",
    RATE_LIMITED: "You can only submit one request every 24 hours.",
  },
  DASHBOARD: {
    FETCH_STOCKS_FAILED : "Failed to fetch stocks",
    FETCH_EXPIRIES_FAILED : "Failed to fetch expiries",
    FETCH_DATE_RANGE_FAILED : "Failed to fetch date range",
    FETCH_STOCK_DATA_FAILED : "Failed to fetch stock data",
  },
  GENERIC: {
    SOMETHING_WENT_WRONG: "Something went wrong. Please try again.",
    SESSION_EXPIRED: "Please log in to access this resource.",
    NETWORK_ERROR: "Unable to connect. Please check your internet connection.",
    INVALID_CREDENTIALS: "Invalid credentials",
  },
};
