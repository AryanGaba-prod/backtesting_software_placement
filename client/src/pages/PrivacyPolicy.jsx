import React from "react";
import { Box, Container, Typography, Divider } from "@mui/material";
import { COLORS } from "../constants/colors";

export default function PrivacyPolicy() {
  return (
    <>
      <title>Privacy Policy | QuantBack</title>
      <meta
        name="description"
        content="Read how QuantBack collects, stores, and protects your account and session data."
      />
      <link rel="canonical" href="https://quantback.com/privacy-policy" />

      <Box
        sx={{
          background: COLORS.MAIN_BG_COLOR,
          minHeight: "100vh",
          pt: { xs: 12, md: 18 },
          pb: { xs: 8, md: 12 },
          color: COLORS.MAIN_WHITE_TEXT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          width: "100%",
        }}
      >
        <Container
          maxWidth="md"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            mx: "auto",
          }}
        >
          {/* Centered Header Section */}
          <Box
            sx={{
              width: "100%",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: { xs: 6, md: 10 },
              px: 2,
            }}
          >
            <Typography
              variant="overline"
              sx={{
                color: COLORS.GREEN_SUB_TEXT,
                fontWeight: 700,
                letterSpacing: "0.15em",
                display: "block",
                mb: 1,
                textAlign: "center",
              }}
            >
              Data Governance
            </Typography>
            <Typography
              variant="h3"
              component="h1"
              sx={{
                fontWeight: 800,
                letterSpacing: "-0.03em",
                fontSize: { xs: "2.2rem", md: "3.5rem" },
                mb: 2,
                textAlign: "center",
              }}
            >
              Privacy Policy
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                fontSize: "0.95rem",
                textAlign: "center",
              }}
            >
              Last Updated: June 2026 • How we handle your account and data.
            </Typography>
          </Box>

          {/* Document Content Stream */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 5,
              px: { xs: 2, sm: 4, md: 0 },
            }}
          >
            {/* Section 1 */}
            <Box id="account-data">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                1. Account Information
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                When you register, we store your username, email address, and a
                securely hashed password — we never store your password in plain
                text. Your email is verified via a one-time code before your
                account becomes active, and any changes to your email or
                password go through the same verification process and are logged
                for your security.
              </Typography>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 2 */}
            <Box id="data-collection">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                2. Session & Device Data We Collect
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 2 }}
              >
                To keep your account secure and let you manage where you're
                logged in, we track:
              </Typography>
              <Box component="ul" sx={{ pl: 3, m: 0, listStyleType: "disc" }}>
                {[
                  "Active login sessions, tied to your device's IP address and browser, so you can see and revoke access from devices you no longer use.",
                  "Timestamps of key account events — logins, password changes, and email changes — kept in an internal activity log.",
                  "Basic request metadata (IP address, browser type) used only for rate-limiting and fraud prevention, never for tracking or advertising.",
                ].map((item, i) => (
                  <Typography
                    key={i}
                    component="li"
                    variant="body1"
                    sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 1 }}
                  >
                    {item}
                  </Typography>
                ))}
              </Box>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 3 */}
            <Box id="data-retention">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                3. Data Retention
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 2 }}
              >
                Your account details and subscription history are kept for as
                long as your account remains active. Temporary and
                security-sensitive data follows a much shorter lifecycle:
              </Typography>
              <Box
                sx={{
                  borderLeft: `3px solid ${COLORS.BLUE_GRADIENT}`,
                  background: "rgba(59, 130, 246, 0.03)",
                  p: 2.5,
                  borderRadius: "0 12px 12px 0",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: COLORS.MAIN_SUB_TEXT,
                    fontStyle: "italic",
                    lineHeight: 1.6,
                  }}
                >
                  "Verification codes expire within minutes of being issued and
                  are permanently deleted once used or expired. Password-reset
                  sessions and email-change requests automatically invalidate
                  after a short window and can never be reused."
                </Typography>
              </Box>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 4 */}
            <Box id="third-party">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                4. Third-Party Services
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                We use trusted third-party providers to operate the platform: an
                email provider to deliver verification codes and account
                notifications, and a media storage provider to host images you
                choose to attach to a support request. We do not sell, rent, or
                share your personal information with advertisers or data
                brokers.
              </Typography>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 5 */}
            <Box id="security-rights">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                5. Your Rights & Account Deletion
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                You can update your email or password at any time from your
                account settings. To request deletion of your account and
                associated data, please reach out through our contact form —
                once processed, your personal information, sessions, and stored
                data are permanently removed from our systems.
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>
    </>
  );
}
