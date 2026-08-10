// components/modals/NoOfLots.jsx (Matched to OptionChain dark/indigo theme)
import React, { useEffect, useState } from "react";
import { Modal, Box, Typography, Chip, IconButton } from "@mui/material";
import { X } from "lucide-react";
import { PrimaryTextField } from "../../../../../components/ui/Input";
import { COLORS } from "../../../../../constants/colors";
import {
  PrimaryButton,
  SecondaryButton,
} from "../../../../../components/ui/Button";

const NoOfLots = ({
  openModal,
  modalData,
  setOpenModal,
  setLegsData,
  legsData,
}) => {
  const [price, setPrice] = useState("");
  const [lots, setLots] = useState(1);

  useEffect(() => {
    if (modalData) {
      const entryPrice =
        modalData?.option === "CE"
          ? modalData?.data?.CallLTP
          : modalData?.data?.PutLTP;
      setPrice(
        entryPrice !== undefined && entryPrice !== null ? entryPrice : ""
      );
    }
  }, [modalData]);

  const onChangePrice = (event) => {
    const val = event.target.value;
    setPrice(val === "" ? "" : Number(val));
  };

  const onChangeLots = (event) => {
    const val = event.target.value;
    setLots(val === "" ? "" : Number(val));
  };

  const handleAddPosition = () => {
    const updatedObject = {
      ...modalData,
      lots: Number(lots) || 1,
      entryPrice: Number(price) || 0,
      exitPrice: 0,
      status: "open",
    };

    setLegsData([...legsData, updatedObject]);
    handleClose();
  };

  const handleClose = () => {
    setOpenModal(false);
    setPrice("");
    setLots(1);
  };

  return (
    <Modal
      open={openModal}
      onClose={handleClose}
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: "blur(3px)",
            backgroundColor: "rgba(0, 0, 0, 0.7)",
          },
        },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "90%", sm: 400 },
          maxWidth: "100%",
          borderRadius: { xs: "1rem", sm: "1.5rem" },
          background: COLORS.MODAL_BG_COLOR,
          color: "#f9fafb",
          boxShadow: "0 8px 32px rgba(0,0,0,0.8)",
          overflow: "hidden",
        }}
      >
        {/* ── Header ── */}
        <Box
          sx={{
            p: 2,
            borderBottom: "1px solid #2d3748",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Chip
              label={modalData?.type || "BUY"}
              sx={{
                fontWeight: 700,
                color: "#fff",
                bgcolor: modalData?.type === "BUY" ? "#16a34a" : "#dc2626",
                boxShadow:
                  modalData?.type === "BUY"
                    ? "0 2px 8px rgba(22,163,74,.4)"
                    : "0 2px 8px rgba(220,38,38,.4)",
              }}
            />
            <Chip
              label={modalData?.option || "CE"}
              variant="outlined"
              sx={{ fontWeight: 700, color: "#a5b4fc", borderColor: "#4f46e5" }}
            />
          </Box>
          <IconButton size="small" onClick={handleClose} sx={{ color: "#94A3B8" }}>
            <X size={18} />
          </IconButton>
        </Box>

        {/* ── Content ── */}
        <Box sx={{ p: 2.5, borderBottom: "1px solid #2d3748" }}>
          <Typography
            variant="subtitle2"
            align="center"
            sx={{ color: "#94A3B8", fontWeight: 500, mb: 2 }}
          >
            {modalData?.stockName} {modalData?.data?.ratedate_x}
            {" | "}
            <Box component="span" sx={{ color: "#818cf8", fontWeight: 700 }}>
              {modalData?.data?.StrikePrice}
              {modalData?.option}
            </Box>
          </Typography>

          <Box display="flex" flexDirection="column" gap={2}>
            <PrimaryTextField
              label="Entry Price"
              type="number"
              value={price}
              onChange={onChangePrice}
              inputProps={{ min: 0 }}
              fullWidth
            />
            <PrimaryTextField
              label="Lots"
              type="number"
              value={lots}
              onChange={onChangeLots}
              inputProps={{ min: 1 }}
              fullWidth
            />
          </Box>
        </Box>

        {/* ── Actions ── */}
        <Box sx={{ p: 2, display: "flex", gap: 2 }}>
          <SecondaryButton variant="outlined" onClick={handleClose} fullWidth sx={{ px: 2.8, py: 1 }}>
            Close
          </SecondaryButton>
          <PrimaryButton variant="contained" onClick={handleAddPosition} fullWidth>
            Add Position
          </PrimaryButton>
        </Box>
      </Box>
    </Modal>
  );
};

export default NoOfLots;