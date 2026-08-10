import { Box, CircularProgress } from "@mui/material";
import { COLORS } from "../../constants/colors";

export default function PageLoader() {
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
