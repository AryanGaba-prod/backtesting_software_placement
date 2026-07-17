// components/modals/NoOfLots.jsx (Matched to OptionChain dark/indigo theme)
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Chip,
} from "@mui/material";

const NoOfLots = ({
  openModal,
  modalData,
  setOpenModal,
  setLegsData,
  legsData,
}) => {
  const [price, setPrice] = useState(0);
  const [lots, setLots] = useState(1);

  useEffect(() => {
    if (modalData) {
      const entryPrice =
        modalData?.option === "CE"
          ? modalData?.data?.CallLTP
          : modalData?.data?.PutLTP;
      setPrice(Number(entryPrice) || 0);
    }
  }, [modalData]);

  const onChangePrice = (event) => {
    setPrice(Number(event.target.value));
  };

  const onChangeLots = (event) => {
    setLots(Number(event.target.value));
  };

  const handleAddPosition = () => {
    const updatedObject = {
      ...modalData,
      Lots: lots,
      EntryPrice: price,
      ExitPrice: 0,
      Status: "open",
    };

    setLegsData([...legsData, updatedObject]);
    setOpenModal(false);
    setPrice(0);
    setLots(1);
  };

  const handleClose = () => {
    setOpenModal(false);
    setPrice(0);
    setLots(1);
  };

  return (
    <Dialog
      open={openModal}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: "blur(3px)",
            backgroundColor: "rgba(0, 0, 0, 0.7)",
          },
        },
      }}
      PaperProps={{
        sx: {
          backgroundColor: "#1a2332",
          color: "#f9fafb",
          borderRadius: { xs: "1rem", sm: "1.5rem" },
          border: "2px solid #4f46e5",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.6)",
          m: { xs: 2, sm: 0 },
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 1,
          bgcolor: "#0f1729",
          borderBottom: "2px solid #4f46e5",
        }}
      >
        <Box display="flex" gap={1} alignItems="center" flexWrap="wrap">
          <Chip
            label={modalData?.type}
            sx={{
              fontWeight: 700,
              fontSize: { xs: "0.7rem", sm: "0.8rem" },
              color: "#ffffff",
              bgcolor: modalData?.type === "BUY" ? "#16a34a" : "#dc2626",
              boxShadow:
                modalData?.type === "BUY"
                  ? "0 2px 8px rgba(22, 163, 74, 0.4)"
                  : "0 2px 8px rgba(220, 38, 38, 0.4)",
            }}
          />
          <Chip
            label={modalData?.option}
            variant="outlined"
            sx={{
              fontWeight: 700,
              color: "#a5b4fc",
              borderColor: "#4f46e5",
              fontSize: { xs: "0.7rem", sm: "0.8rem" },
            }}
          />
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: "#2d3748", bgcolor: "#1a2332" }}>
        <Typography
          variant="subtitle2"
          gutterBottom
          fontWeight={500}
          align="center"
          sx={{
            color: "#94A3B8",
            fontSize: { xs: "0.75rem", sm: "0.875rem" },
          }}
        >
          {modalData?.stockName}
          {modalData?.data?.ratedate_x} |&nbsp;
          <Box component="span" sx={{ color: "#818cf8", fontWeight: 700 }}>
            {modalData?.data?.StrikePrice}
            {modalData?.option}
          </Box>
        </Typography>

        <Box
          mt={2}
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          gap={2}
        >
          <TextField
            label="Entry Price"
            type="number"
            value={price}
            onChange={onChangePrice}
            inputProps={{ min: 1 }}
            fullWidth
            sx={{
              "& .MuiInputLabel-root": {
                color: "#94A3B8",
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
              },
              "& .MuiInputLabel-root.Mui-focused": { color: "#818cf8" },
              "& .MuiOutlinedInput-root": {
                bgcolor: "#0f1729",
                borderRadius: "0.5rem",
                "& fieldset": { borderColor: "#2d3748" },
                "&:hover fieldset": { borderColor: "#4f46e5" },
                "&.Mui-focused fieldset": { borderColor: "#4f46e5", borderWidth: "2px" },
                "& input": {
                  color: "#f9fafb",
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                },
              },
            }}
          />
          <TextField
            label="Lots"
            type="number"
            value={lots}
            onChange={onChangeLots}
            inputProps={{ min: 1 }}
            fullWidth
            sx={{
              "& .MuiInputLabel-root": {
                color: "#94A3B8",
                fontSize: { xs: "0.75rem", sm: "0.875rem" },
              },
              "& .MuiInputLabel-root.Mui-focused": { color: "#818cf8" },
              "& .MuiOutlinedInput-root": {
                bgcolor: "#0f1729",
                borderRadius: "0.5rem",
                "& fieldset": { borderColor: "#2d3748" },
                "&:hover fieldset": { borderColor: "#4f46e5" },
                "&.Mui-focused fieldset": { borderColor: "#4f46e5", borderWidth: "2px" },
                "& input": {
                  color: "#f9fafb",
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                },
              },
            }}
          />
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          p: 2,
          gap: 1,
          flexWrap: "wrap",
          bgcolor: "#0f1729",
          borderTop: "1px solid #2d3748",
        }}
      >
        <Button
          onClick={handleClose}
          variant="outlined"
          sx={{
            color: "#f9fafb",
            borderColor: "#4b5563",
            borderRadius: "0.5rem",
            fontWeight: 600,
            "&:hover": {
              borderColor: "#818cf8",
              backgroundColor: "rgba(79, 70, 229, 0.08)",
            },
            fontSize: { xs: "0.7rem", sm: "0.875rem" },
            flex: { xs: 1, sm: 0 },
          }}
        >
          Close
        </Button>
        <Button
          onClick={handleAddPosition}
          variant="contained"
          sx={{
            bgcolor: "#4f46e5",
            fontWeight: 700,
            borderRadius: "0.5rem",
            boxShadow: "0 2px 8px rgba(79, 70, 229, 0.5)",
            "&:hover": {
              bgcolor: "#4338ca",
              boxShadow: "0 4px 12px rgba(79, 70, 229, 0.6)",
            },
            fontSize: { xs: "0.7rem", sm: "0.875rem" },
            flex: { xs: 1, sm: 0 },
          }}
        >
          Add Position
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NoOfLots;