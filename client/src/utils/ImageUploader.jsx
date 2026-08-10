import React, { useRef, useState, useEffect } from "react";
import {
  Box,
  Typography,
  IconButton,
  FormHelperText,
  Stack,
  Paper,
} from "@mui/material";
import { UploadCloud, Trash2, Image as ImageIcon } from "lucide-react";
import { COLORS } from "../constants/colors"; // Adjust relative path to your COLORS constants/colors

export default function ImageUploader({
  value = [],
  onChange,
  maxFiles = 2,
  maxSizeMB = 5,
  error,
  helperText,
}) {
  const fileInputRef = useRef(null);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const objectUrls = value.map((file) => URL.createObjectURL(file));
    setPreviews(objectUrls);


    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [value]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length) return;


    const validFiles = selectedFiles.filter((file) => {
      const isImage = file.type.startsWith("image/");
      const isValidSize = file.size <= maxSizeMB * 1024 * 1024;
      return isImage && isValidSize;
    });

    const updatedFiles = [...value, ...validFiles].slice(0, maxFiles);
    onChange(updatedFiles);


    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveFile = (indexToRemove) => {
    const updatedFiles = value.filter((_, index) => index !== indexToRemove);
    onChange(updatedFiles);
  };

  return (
    <Box sx={{ width: "100%" }}>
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
          Attachments (Optional)
        </Typography>
        <Typography variant="caption" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
          {value.length}/{maxFiles} attached
        </Typography>
      </Box>


      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: "none" }}
        onChange={handleFileChange}
      />


      {value.length < maxFiles && (
        <Paper
          onClick={() => fileInputRef.current?.click()}
          elevation={0}
          sx={{
            p: 3,
            border: `1px dashed ${error ? "#EF4444" : COLORS.CARD_BORDER}`,
            borderRadius: "12px",
            backgroundColor: COLORS.INPUT_BG,
            cursor: "pointer",
            textAlign: "center",
            transition: "all 0.2s ease",
            "&:hover": {
              borderColor: COLORS.BLUE_GRADIENT,
              backgroundColor: "rgba(255, 255, 255, 0.02)",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mb: 1,
              color: COLORS.GREEN_SUB_TEXT,
            }}
          >
            <UploadCloud size={36} />
          </Box>
          <Typography
            variant="body2"
            sx={{ color: COLORS.MAIN_WHITE_TEXT, fontWeight: 500 }}
          >
            Click or drag images to attach
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: COLORS.MAIN_SUB_TEXT, display: "block", mt: 0.5 }}
          >
            PNG, JPG, or WEBP up to {maxSizeMB}MB (Max {maxFiles} files)
          </Typography>
        </Paper>
      )}


      {value.length > 0 && (
        <Stack spacing={1} sx={{ mt: value.length < maxFiles ? 2 : 0 }}>
          {value.map((file, index) => (
            <Box
              key={`${file.name}-${index}`}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                p: 1.5,
                borderRadius: "10px",
                backgroundColor: COLORS.INPUT_BG,
                border: `1px solid ${COLORS.CARD_BORDER}`,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  overflow: "hidden",
                }}
              >
                {previews[index] ? (
                  <Box
                    component="img"
                    src={previews[index]}
                    alt={file.name}
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "6px",
                      objectFit: "cover",
                      backgroundColor: "rgba(0,0,0,0.2)",
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "6px",
                      backgroundColor: "rgba(255,255,255,0.05)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: COLORS.MAIN_SUB_TEXT,
                    }}
                  >
                    <ImageIcon size={20} />
                  </Box>
                )}

                <Box sx={{ overflow: "hidden" }}>
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{
                      color: COLORS.MAIN_WHITE_TEXT,
                      fontWeight: 500,
                      maxWidth: "220px",
                    }}
                  >
                    {file.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: COLORS.MAIN_SUB_TEXT }}
                  >
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </Typography>
                </Box>
              </Box>

              <IconButton
                size="small"
                onClick={() => handleRemoveFile(index)}
                sx={{
                  color: "rgba(241, 245, 249, 0.4)",
                  "&:hover": { color: "#EF4444" },
                }}
              >
                <Trash2 size={18} />
              </IconButton>
            </Box>
          ))}
        </Stack>
      )}

      {helperText && (
        <FormHelperText
          sx={{ color: error ? "#EF4444" : COLORS.MAIN_SUB_TEXT, mt: 1, mx: 0 }}
        >
          {helperText}
        </FormHelperText>
      )}
    </Box>
  );
}