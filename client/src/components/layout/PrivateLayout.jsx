// layouts/PrivateLayout.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { Box, CircularProgress } from "@mui/material";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { useAuthStore } from "../../store/authStore";
import { ENV } from "../../config/env.config";
import { customToast } from "../../toast/toastService";
import { MESSAGES } from "../../constants/toastMessage";
import { COLORS } from "../../constants/colors";

export default function PrivateLayout() {
  const location = useLocation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const [checking, setChecking] = useState(!accessToken);
  const [authFailed, setAuthFailed] = useState(false);

  useEffect(() => {
    if (accessToken) {
      setChecking(false);
      return;
    }

    let cancelled = false;

    axios
      .post(`${ENV.BASE_URL}/auth/refresh`, {}, { withCredentials: true })
      .then((response) => {
        if (cancelled) return;
        const { accessToken: newAccessToken } = response.data;

        if (newAccessToken) {
          useAuthStore.getState().setAccessToken(newAccessToken);
        } else {
          setAuthFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          useAuthStore.getState().clearAuth();
          setAuthFailed(true);
        }
        customToast(MESSAGES.GENERIC.SESSION_EXPIRED, "error");
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (checking) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: COLORS.MAIN_BG_COLOR,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!accessToken || authFailed) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      <Header />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
}
