import React from "react";
import {
  Box,
  Container,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  TextField,
  Button,
  Divider,
  FormHelperText,
  CircularProgress,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormValidator } from "../../../../../shared/src/validators/contactFormValidator";
import { useContact } from "../hooks/useContact";
import { COLORS } from "../../../constants/colors";
import ImageUploader from "../../../utils/ImageUploader";

export default function Contact() {
  const { submitContactTicket, loading, error } = useContact();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactFormValidator),
    defaultValues: {
      category: "ticket_classification_feedback",
      message: "",
      attachments: [],
    },
  });

  const messageValue = watch("message") || "";
  const maxChars = 1024;
  const charsLeft = maxChars - messageValue.length;

  const onSubmit = async (data) => {
    try {
      await submitContactTicket(data);
      reset();
    } catch (err) {
      console.error("Submission error:", err);
    }
  };

  const onError = (formErrors) => {
    console.error("Validation failed, form did not submit:", formErrors);
  };

  return (
    <>
      <title>Contact | QuantBack</title>
      <meta name="robots" content="noindex, nofollow" />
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
          <Box
            sx={{
              width: "100%",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: { xs: 5, md: 8 },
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
                textAlign: "center",
              }}
            >
              Open a Ticket
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                maxWidth: 550,
                mx: "auto",
                fontSize: "1.02rem",
                textAlign: "center",
              }}
            >
              Flag a bug in the option chain, an issue with your payoff calculations,
              or general feedback — every submission reaches our team directly.
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit, onError)}
            noValidate
            autoComplete="off"
            sx={{
              width: "100%",
              maxWidth: "680px",
              display: "flex",
              flexDirection: "column",
              gap: 4,
              px: { xs: 2, sm: 4, md: 0 },
            }}
          >
            {/* Classification Selection */}
            <FormControl component="fieldset" error={Boolean(errors.category)}>
              <FormLabel
                component="legend"
                sx={{
                  color: COLORS.MAIN_WHITE_TEXT,
                  fontWeight: 600,
                  mb: 2,
                  fontSize: "0.95rem",
                  "&.Mui-focused": { color: COLORS.MAIN_WHITE_TEXT },
                }}
              >
                Ticket Classification
              </FormLabel>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    {...field}
                    row
                    sx={{
                      gap: { xs: 1, sm: 3 },
                      "& .MuiFormControlLabel-label": {
                        color: COLORS.MAIN_SUB_TEXT,
                        fontSize: "0.9rem",
                      },
                      "& .MuiRadio-root": {
                        color: "rgba(241, 245, 249, 0.2)",
                        "&.Mui-checked": {
                          color: COLORS.GREEN_SUB_TEXT,
                        },
                      },
                    }}
                  >
                    <FormControlLabel
                      value="ticket_classification_feedback"
                      control={<Radio />}
                      label="Feedback"
                    />
                    <FormControlLabel
                      value="engine_bug"
                      control={<Radio />}
                      label="Engine Bug"
                    />
                    <FormControlLabel
                      value="data_margin_issue"
                      control={<Radio />}
                      label="Data/Margin Issue"
                    />
                    <FormControlLabel
                      value="general_query"
                      control={<Radio />}
                      label="General Query"
                    />
                  </RadioGroup>
                )}
              />
              {errors.category && (
                <FormHelperText sx={{ color: "#EF4444", mt: 1 }}>
                  {errors.category.message}
                </FormHelperText>
              )}
            </FormControl>

            <Divider sx={{ borderColor: COLORS.CARD_BORDER }} />

            {/* Message Area */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1.5,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: COLORS.MAIN_WHITE_TEXT }}
                >
                  Log Parameters or Message Body
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: charsLeft < 50 ? "#EF4444" : COLORS.MAIN_SUB_TEXT,
                    fontWeight: charsLeft < 50 ? 700 : 400,
                  }}
                >
                  {charsLeft} characters remaining
                </Typography>
              </Box>

              <Controller
                name="message"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    multiline
                    rows={8}
                    fullWidth
                    error={Boolean(errors.message)}
                    helperText={errors.message?.message}
                    placeholder="Describe the issue — a bug in the option chain, a payoff calculation that looks off, or a feature you'd like to see..."
                    variant="outlined"
                    slotProps={{
                      htmlInput: { maxLength: maxChars },
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: COLORS.INPUT_BG,
                        color: COLORS.MAIN_WHITE_TEXT,
                        borderRadius: "12px",
                        "& fieldset": {
                          borderColor: COLORS.CARD_BORDER,
                        },
                        "&:hover fieldset": {
                          borderColor: "rgba(241, 245, 249, 0.2)",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: COLORS.BLUE_GRADIENT,
                          borderWidth: "1px",
                        },
                      },
                      "& .MuiFormHelperText-root": {
                        color: "#EF4444",
                        mt: 1,
                        mx: 0,
                      },
                    }}
                  />
                )}
              />
            </Box>

            {/* Attachment Uploader Controlled Component */}
            <Controller
              name="attachments"
              control={control}
              render={({ field }) => (
                <ImageUploader
                  value={field.value}
                  onChange={(files) => field.onChange(files)}
                  maxFiles={2}
                  maxSizeMB={5}
                  error={Boolean(errors.attachments)}
                  helperText={errors.attachments?.message}
                />
              )}
            />

            {error && (
              <Typography
                variant="body2"
                sx={{ color: "#EF4444", textAlign: "center" }}
              >
                {error}
              </Typography>
            )}

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading || messageValue.trim().length === 0}
              sx={{
                py: 1.8,
                borderRadius: "12px",
                fontWeight: 700,
                textTransform: "none",
                fontSize: "1rem",
                letterSpacing: "0.02em",
                background: `linear-gradient(90deg, ${COLORS.GREEN_SUB_TEXT} 0%, ${COLORS.BLUE_GRADIENT} 100%)`,
                boxShadow: "none",
                transition: "transform 0.2s, opacity 0.2s",
                "&:hover": {
                  boxShadow: "none",
                  transform: "translateY(-1px)",
                  opacity: 0.95,
                },
                "&:active": {
                  transform: "translateY(1px)",
                },
                "&.Mui-disabled": {
                  background: "rgba(241, 245, 249, 0.04)",
                  color: "rgba(241, 245, 249, 0.2)",
                },
              }}
            >
              {loading ? (
                <CircularProgress
                  size={24}
                  sx={{ color: COLORS.MAIN_WHITE_TEXT }}
                />
              ) : (
                "Dispatch Ticket to Queue"
              )}
            </Button>
          </Box>
        </Container>
      </Box>
    </>
  );
}
