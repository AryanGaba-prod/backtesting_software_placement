import React, { useEffect, useState } from "react";
import { Container, Typography, Box, Skeleton, Chip } from "@mui/material";
import { User, Mail, ShieldCheck, AlertCircle } from "lucide-react";
import DashboardLayout from "../features/dashboard/components/DashboardLayout";
import { PrimaryTextField } from "../components/ui/Input";
import { COLORS } from "../constants/colors";
import protectedAPI from "../api/baseClient";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await protectedAPI.get("/user/profile");

        if (isMounted) {
          const userData =
            response.data?.data?.user || response.data?.user || response.data;
          setProfile(userData);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load user profile information.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
      case "verified":
        return {
          bg: "rgba(0, 200, 150, 0.15)",
          text: COLORS.GREEN_SUB_TEXT,
          border: COLORS.GREEN_SUB_TEXT,
        };
      case "pending":
        return {
          bg: "rgba(245, 158, 11, 0.15)",
          text: COLORS.WARNING_BACKGROUND,
          border: COLORS.WARNING_BACKGROUND,
        };
      default:
        return {
          bg: "rgba(239, 68, 68, 0.15)",
          text: COLORS.DANGER_BACKGROUND,
          border: COLORS.DANGER_BACKGROUND,
        };
    }
  };

  const statusStyle = getStatusColor(profile?.status);

  return (
    <>
      <title>Profile | QuantBack</title>
      <meta name="robots" content="noindex, nofollow" />
      <DashboardLayout>
        <Container
          maxWidth={false}
          sx={{
            maxWidth: "800px !important",
            px: { xs: 2, md: 3 },
            py: 4,
          }}
        >
          {/* Header */}
          <Box sx={{ textAlign: "center", mb: 5 }}>
            <Typography
              variant="h3"
              component="h1"
              sx={{
                color: COLORS.MAIN_WHITE_TEXT || "#FFFFFF",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                fontSize: { xs: "2rem", md: "2.8rem" },
                mb: 1,
              }}
            >
              User{" "}
              <Box
                component="span"
                sx={{
                  background:
                    COLORS.BLUE_GRADIENT ||
                    "linear-gradient(90deg, #00C896 0%, #0088FF 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Profile
              </Box>
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: COLORS.MAIN_SUB_TEXT || "#94A3B8" }}
            >
              View your verified account details and status
            </Typography>
          </Box>

          <Box
            sx={{
              p: { xs: 3, sm: 4 },
              borderRadius: "16px",
              border: `1px solid ${COLORS.CARD_BORDER || "rgba(255, 255, 255, 0.1)"}`,
              background: COLORS.CARD_BACKGROUND || "rgba(15, 23, 42, 0.6)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
              backdropFilter: "blur(12px)",
            }}
          >
            {loading ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <Skeleton
                  variant="rounded"
                  height={56}
                  sx={{ bgcolor: "rgba(255,255,255,0.05)" }}
                />
                <Skeleton
                  variant="rounded"
                  height={56}
                  sx={{ bgcolor: "rgba(255,255,255,0.05)" }}
                />
                <Skeleton
                  variant="rounded"
                  height={56}
                  sx={{ bgcolor: "rgba(255,255,255,0.05)" }}
                />
              </Box>
            ) : error ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  p: 2,
                  borderRadius: "8px",
                  bgcolor: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#EF4444",
                }}
              >
                <AlertCircle size={20} />
                <Typography variant="body2">{error}</Typography>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {/* Username Field */}
                <Box>
                  <PrimaryTextField
                    label="Username"
                    value={profile?.username || ""}
                    slotProps={{
                      htmlInput: { readOnly: true },
                      input: {
                        startAdornment: (
                          <User
                            size={18}
                            style={{
                              marginRight: 10,
                              color: COLORS.MAIN_SUB_TEXT || "#94A3B8",
                            }}
                          />
                        ),
                      },
                    }}
                    fullWidth
                  />
                </Box>

                <Box>
                  <PrimaryTextField
                    label="Email Address"
                    value={profile?.email || ""}
                    slotProps={{
                      htmlInput: { readOnly: true },
                      input: {
                        startAdornment: (
                          <Mail
                            size={18}
                            style={{
                              marginRight: 10,
                              color: COLORS.MAIN_SUB_TEXT || "#94A3B8",
                            }}
                          />
                        ),
                      },
                    }}
                    fullWidth
                  />
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: COLORS.MAIN_SUB_TEXT || "#94A3B8",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                    }}
                  >
                    Account Status
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      p: "14px 16px",
                      borderRadius: "8px",
                      border: `1px solid ${COLORS.CARD_BORDER || "rgba(255, 255, 255, 0.1)"}`,
                      backgroundColor: "rgba(255, 255, 255, 0.02)",
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        color: COLORS.MAIN_WHITE_TEXT || "#FFFFFF",
                        fontWeight: 600,
                        textTransform: "capitalize",
                      }}
                    >
                      {profile?.status || "Unknown"}
                    </Typography>

                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                    >
                      <ShieldCheck size={20} color={statusStyle.text} />
                      <Chip
                        label={profile?.status?.toUpperCase() || "N/A"}
                        size="small"
                        sx={{
                          backgroundColor: statusStyle.bg,
                          color: statusStyle.text,
                          border: `1px solid ${statusStyle.border}`,
                          fontWeight: 700,
                          fontSize: "0.75rem",
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </Container>
      </DashboardLayout>
    </>
  );
}
