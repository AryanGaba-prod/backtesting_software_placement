// components/EditPositionModal.jsx
import React, { useState, useEffect } from "react";
import {
  Modal,
  Box,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  IconButton,
  Button,
} from "@mui/material";
import { Wrench, Trash2 as TrashIcon, X } from "lucide-react";
import { COLORS } from "../../../constants/colors";
import { PrimaryTextField } from "../../../components/ui/Input";
import ConfirmationModal from "../../../components/modals/ConfirmationModal";

export default function EditPositionModal({
  open,
  onClose,
  leg,
  onModify,
  onDelete,
}) {
  const [optionType, setOptionType] = useState("CE");
  const [tradeType, setTradeType] = useState("BUY");
  const [lots, setLots] = useState(1);
  const [entryPrice, setEntryPrice] = useState(0);
  const [exitPrice, setExitPrice] = useState(0);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  // Sync local form state whenever a new leg is passed in / modal opens
  useEffect(() => {
    if (leg) {
      setOptionType(leg.option ?? "CE");
      setTradeType(leg.type ?? "BUY");
      setLots(leg.lots ?? 1);
      setEntryPrice(leg.entryPrice ?? 0);
      setExitPrice(leg.exitPrice ?? 0);
    }
  }, [leg]);

  const handleModify = () => {
    onModify?.({
      id: leg?.id,
      option: optionType,
      type: tradeType,
      lots: Number(lots),
      entryPrice: Number(entryPrice),
      exitPrice: Number(exitPrice),
    });
  };

  const handleConfirmDelete = () => {
    onDelete?.(leg?.id);
    setOpenDeleteModal(false);
    onClose?.(); // Close the edit modal after deletion
  };

  return (
    <>
      <Modal open={open} onClose={onClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 420 },
            borderRadius: "16px",
            border: "1px solid rgba(241, 245, 249, 0.08)",
            background: COLORS.MODAL_BG_COLOR,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.8)",
            backdropFilter: "blur(16px)",
            p: { xs: 3, sm: 4 },
          }}
        >
          {/* ── Header ── */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 3,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: "1.25rem",
                  background: COLORS.LOGO_TEXT_COLOR,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Edit Position
              </Typography>
              <Wrench size={18} color={COLORS.GREEN_SUB_TEXT} />
            </Box>
            <IconButton
              size="small"
              onClick={onClose}
              sx={{ color: COLORS.LINK_TEXT_COLOR }}
            >
              <X size={18} />
            </IconButton>
          </Box>

          {/* ── Option Type ── */}
          <Typography
            sx={{
              color: COLORS.GREEN_SUB_TEXT,
              fontWeight: 600,
              fontSize: "0.9rem",
              mb: 1,
            }}
          >
            Select Option Type:
          </Typography>
          <RadioGroup
            row
            value={optionType}
            onChange={(e) => setOptionType(e.target.value)}
            sx={{
              mb: 3,
              "& .MuiFormControlLabel-label": {
                color: COLORS.MAIN_WHITE_TEXT,
                fontSize: "0.9rem",
              },
              "& .MuiRadio-root": {
                color: "rgba(241, 245, 249, 0.25)",
                "&.Mui-checked": { color: COLORS.GREEN_SUB_TEXT },
              },
            }}
          >
            <FormControlLabel value="PE" control={<Radio />} label="PE (Put)" />
            <FormControlLabel
              value="CE"
              control={<Radio />}
              label="CE (Call)"
            />
          </RadioGroup>

          {/* ── Trade Type ── */}
          <Typography
            sx={{
              color: COLORS.GREEN_SUB_TEXT,
              fontWeight: 600,
              fontSize: "0.9rem",
              mb: 1,
            }}
          >
            Select Trade Type:
          </Typography>
          <RadioGroup
            row
            value={tradeType}
            onChange={(e) => setTradeType(e.target.value)}
            sx={{
              mb: 3,
              "& .MuiFormControlLabel-label": {
                color: COLORS.MAIN_WHITE_TEXT,
                fontSize: "0.9rem",
              },
              "& .MuiRadio-root": {
                color: "rgba(241, 245, 249, 0.25)",
                "&.Mui-checked": { color: COLORS.GREEN_SUB_TEXT },
              },
            }}
          >
            <FormControlLabel value="BUY" control={<Radio />} label="Buy" />
            <FormControlLabel value="SELL" control={<Radio />} label="Sell" />
          </RadioGroup>

          {/* ── Lot Quantity ── */}
          <PrimaryTextField
            label="Lot Quantity"
            type="number"
            fullWidth
            value={lots}
            onChange={(e) => setLots(e.target.value)}
            sx={{ mb: 2.5 }}
            slotProps={{ htmlInput: { min: 1 } }}
          />

          {/* ── Entry Price ── */}
          <PrimaryTextField
            label="Modified Option Entry Price"
            type="number"
            fullWidth
            value={entryPrice}
            onChange={(e) => setEntryPrice(e.target.value)}
            helperText="Current entry price for the trade leg."
            sx={{ mb: 2.5 }}
          />

          {/* ── Exit Price ── */}
          <PrimaryTextField
            label="Enter Exit Price"
            type="number"
            fullWidth
            value={exitPrice}
            onChange={(e) => setExitPrice(e.target.value)}
            helperText="Price at which the position will be closed."
            sx={{ mb: 3 }}
          />

          {/* ── Footer actions ── */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button
                variant="outlined"
                onClick={onClose}
                sx={{
                  color: COLORS.MAIN_SUB_TEXT,
                  borderColor: "rgba(241, 245, 249, 0.15)",
                  textTransform: "none",
                  fontWeight: 600,
                  "&:hover": {
                    borderColor: "rgba(241, 245, 249, 0.3)",
                    bgcolor: "rgba(255,255,255,0.03)",
                  },
                }}
              >
                Close
              </Button>
              <Button
                variant="contained"
                onClick={handleModify}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  background:
                    COLORS.BUTTON_COLOR ||
                    "linear-gradient(90deg, #00C896, #3B82F6)",
                  color: COLORS.BUTTON_TEXT_COLOR || "#fff",
                  boxShadow: "none",
                  "&:hover": { filter: "brightness(1.1)", boxShadow: "none" },
                }}
              >
                Modify
              </Button>
            </Box>

            <IconButton
              onClick={() => setOpenDeleteModal(true)}
              sx={{
                color: "#f87171",
                border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: "8px",
                "&:hover": {
                  bgcolor: "rgba(239,68,68,0.08)",
                  borderColor: "#f87171",
                },
              }}
            >
              <TrashIcon size={18} />
            </IconButton>
          </Box>
        </Box>
      </Modal>

      <ConfirmationModal
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Position"
        message="Are you sure you want to delete this trade leg? This action cannot be undone."
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
}
