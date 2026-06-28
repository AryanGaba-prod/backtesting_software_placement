import React, { useState } from "react";
import { Box, Container, Typography, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, TextField, Button, Divider } from "@mui/material";

const COLORS = {
  BG_GRADIENT: "linear-gradient(180deg, #060B19 0%, #020408 100%)",
  MAIN_WHITE: "#F1F5F9",
  SUB_TEXT: "#94A3B8",
  BRAND_GREEN: "#00C896",
  BRAND_BLUE: "#3B82F6",
  CARD_BORDER: "rgba(241, 245, 249, 0.08)",
  INPUT_BG: "rgba(15, 23, 42, 0.6)"
};

export default function Contact() {
  const [msgType, setMsgType] = useState("feedback");
  const [message, setMessage] = useState("");

  // Helper logic to prevent exceeding a 1024-word block limit
  const handleTextChange = () => {
    const text = e.target.value;
    const words = text.trim().split(/\s+/).filter(Boolean);
    
    if (words.length <= 1024) {
      setMessage(text);
    } else {
      // Hard truncate back down to the 1024th word boundary
      const truncatedText = text.split(/\s+/).slice(0, 1024).join(" ");
      setMessage(truncatedText);
    }
  };

  // Compute remaining words available in the buffer
  const currentWordCount = message.trim().split(/\s+/).filter(Boolean).length;
  const wordsLeft = 1024 - currentWordCount;

  return (
    <Box
      sx={{
        background: COLORS.BG_GRADIENT,
        minHeight: "100vh",
        pt: { xs: 12, md: 18 },
        pb: { xs: 8, md: 12 },
        color: COLORS.MAIN_WHITE,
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
          mx: "auto"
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
            mb: { xs: 5, md: 8 }, 
            px: 2 
          }}
        >
          <Typography
            variant="overline"
            sx={{
              color: COLORS.BRAND_GREEN,
              fontWeight: 700,
              letterSpacing: "0.15em",
              display: "block",
              mb: 1,
              textAlign: "center"
            }}
          >
            Engineering Comms
          </Typography>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.03em",
              fontSize: { xs: "2.2rem", md: "3.5rem" },
              mb: 2,
              textAlign: "center"
            }}
          >
            Open a Ticket
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              color: COLORS.SUB_TEXT, 
              maxWidth: 550,
              mx: "auto",
              fontSize: "1.02rem",
              textAlign: "center" 
            }}
          >
            Submit your infrastructure parameters, bug profiles, or engine feedback directly to our core diagnostic queue.
          </Typography>
        </Box>

        {/* Form Core Containment Block */}
        <Box
          component="form"
          noValidate
          autoComplete="off"
          sx={{
            width: "100%",
            maxWidth: "680px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            px: { xs: 2, sm: 4, md: 0 }
          }}
        >
          {/* Message Type Selection Matrix */}
          <FormControl component="fieldset">
            <FormLabel 
              component="legend" 
              sx={{ 
                color: COLORS.MAIN_WHITE, 
                fontWeight: 600, 
                mb: 2,
                fontSize: "0.95rem",
                "&.Mui-focused": { color: COLORS.MAIN_WHITE }
              }}
            >
              Ticket Classification
            </FormLabel>
            <RadioGroup
              row
              value={msgType}
              onChange={(e) => setMsgType(e.target.value)}
              sx={{
                gap: { xs: 1, sm: 3 },
                "& .MuiFormControlLabel-label": {
                  color: COLORS.SUB_TEXT,
                  fontSize: "0.9rem"
                },
                "& .MuiRadio-root": {
                  color: "rgba(241, 245, 249, 0.2)",
                  "&.Mui-checked": {
                    color: COLORS.BRAND_GREEN
                  }
                }
              }}
            >
              <FormControlLabel value="feedback" control={<Radio />} label="Feedback" />
              <FormControlLabel value="bug" control={<Radio />} label="Engine Bug" />
              <FormControlLabel value="data-issue" control={<Radio />} label="Data/Margin Issue" />
              <FormControlLabel value="general" control={<Radio />} label="General Query" />
            </RadioGroup>
          </FormControl>

          <Divider sx={{ borderColor: COLORS.CARD_BORDER }} />

          {/* Textarea Pipeline Field */}
          <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: COLORS.MAIN_WHITE }}>
                Log Parameters or Message Body
              </Typography>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: wordsLeft < 50 ? "#EF4444" : COLORS.SUB_TEXT,
                  fontWeight: wordsLeft < 50 ? 700 : 400
                }}
              >
                {wordsLeft} words remaining
              </Typography>
            </Box>
            
            <TextField
              multiline
              rows={8}
              fullWidth
              value={message}
              onChange={handleTextChange}
              placeholder="Paste terminal diagnostic traces, state variables, or quantitative enhancement proposals here..."
              variant="outlined"
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: COLORS.INPUT_BG,
                  color: COLORS.MAIN_WHITE,
                  borderRadius: "12px",
                  "& fieldset": {
                    borderColor: COLORS.CARD_BORDER,
                  },
                  "&:hover fieldset": {
                    borderColor: "rgba(241, 245, 249, 0.2)",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: COLORS.BRAND_BLUE,
                    borderWidth: "1px"
                  },
                },
              }}
            />
          </Box>

          {/* Action Dispatcher Button */}
          <Button
            variant="contained"
            fullWidth
            disabled={message.trim().length === 0}
            sx={{
              py: 1.8,
              borderRadius: "12px",
              fontWeight: 700,
              textTransform: "none",
              fontSize: "1rem",
              letterSpacing: "0.02em",
              background: `linear-gradient(90deg, ${COLORS.BRAND_GREEN} 0%, ${COLORS.BRAND_BLUE} 100%)`,
              boxShadow: "none",
              transition: "transform 0.2s, opacity 0.2s",
              "&:hover": {
                boxShadow: "none",
                transform: "translateY(-1px)",
                opacity: 0.95
              },
              "&:active": {
                transform: "translateY(1px)"
              },
              "&.Mui-disabled": {
                background: "rgba(241, 245, 249, 0.04)",
                color: "rgba(241, 245, 249, 0.2)"
              }
            }}
          >
            Dispatch Ticket to Queue
          </Button>
        </Box>
      </Container>
    </Box>
  );
}