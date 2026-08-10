import React from "react";
import { Modal, Box, Typography, IconButton } from "@mui/material";
import { AlertTriangle, X } from "lucide-react";
import { COLORS } from "../../constants/colors";
import { PrimaryButton, SecondaryButton } from "../ui/Button"; 

export default function ConfirmationModal({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  cancelText = "Cancel",
  confirmText = "Confirm",
  variant = "danger",
  icon,
}) {

  const getButtonStyles = () => {
    switch (variant) {
      case "danger":
        return {
          bg: "#ef4444",
          hoverBg: "#dc2626",
          textColor: COLORS.MAIN_WHITE_TEXT || "#ffffff",
        };
      case "warning":
        return {
          bg: "#f59e0b",
          hoverBg: "#d97706",
          textColor: COLORS.MAIN_WHITE_TEXT || "#ffffff",
        };
      case "primary":
      default:
        return {
          bg: COLORS.BUTTON_COLOR,
          hoverBg: COLORS.BUTTON_COLOR,
          textColor: COLORS.BUTTON_TEXT_COLOR,
        };
    }
  };

  const btnStyles = getButtonStyles();

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "90%", sm: 400 },
          borderRadius: "16px",
          border: "1px solid rgba(241, 245, 249, 0.08)",
          background: COLORS.MODAL_BG_COLOR || "#0f172a",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.8)",
          backdropFilter: "blur(16px)",
          p: { xs: 3, sm: 3.5 },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            {icon ? (
              icon
            ) : (
              <AlertTriangle
                size={20}
                color={variant === "danger" ? COLORS.DANGER_BACKGROUND : COLORS.GREEN_SUB_TEXT}
              />
            )}
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: "1.15rem",
                color: COLORS.MAIN_WHITE_TEXT || "#ffffff",
              }}
            >
              {title}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={onClose}
            sx={{ color: COLORS.LINK_TEXT_COLOR || "#94a3b8" }}
          >
            <X size={18} />
          </IconButton>
        </Box>

        <Typography
          sx={{
            color: COLORS.MAIN_SUB_TEXT || "rgba(241, 245, 249, 0.7)",
            fontSize: "0.9rem",
            lineHeight: 1.5,
            mb: 3.5,
          }}
        >
          {message}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >

          <SecondaryButton
            onClick={onClose}
            fullWidth
            sx={{
              px: 2,         
              py: 1,         
              fontSize: "0.875rem",
              borderRadius: "8px", 
            }}
          >
            {cancelText}
          </SecondaryButton>

          <PrimaryButton
            onClick={onConfirm}
            fullWidth
            sx={{
              fontWeight: 700,
              boxShadow: "none",
              background: btnStyles.bg,
              color: btnStyles.textColor,
              "&:hover": {
                background: btnStyles.hoverBg,
                boxShadow: "none",
                transform: "translateY(-1px)",
              },
            }}
          >
            {confirmText}
          </PrimaryButton>
        </Box>
      </Box>
    </Modal>
  );
}