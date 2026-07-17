// pages/OptionChainPage.jsx
import React, { useState, useMemo, memo } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
} from "@mui/material";
import { ChevronDown as ExpandMoreIcon } from "lucide-react";
import DashboardLayout from "../DashboardLayout";
import NoOfLots from "./modals/NoOfLots";
import StrategyBuilder from "./StrategyBuilder";
import { COLORS } from "../../../../constant";

// Dummy data for the options chain
const generateDummyData = () => {
  const baseStrike = 24000;
  const strikes = [];
  for (let i = -10; i <= 10; i++) {
    const strike = baseStrike + i * 100;
    strikes.push({
      StrikePrice: strike,
      CallGamma: (Math.random() * 0.5 + 0.1).toFixed(4),
      CallVega: (Math.random() * 20 + 5).toFixed(2),
      CallTheta: (Math.random() * -30 - 10).toFixed(2),
      CallDelta: (Math.random() * 0.6 + 0.1).toFixed(3),
      CallLTP: (Math.random() * 200 + 50).toFixed(2),
      CallIV: (Math.random() * 30 + 10).toFixed(2),
      PutGamma: (Math.random() * 0.5 + 0.1).toFixed(4),
      PutVega: (Math.random() * 20 + 5).toFixed(2),
      PutTheta: (Math.random() * -30 - 10).toFixed(2),
      PutDelta: (Math.random() * -0.6 - 0.1).toFixed(3),
      PutLTP: (Math.random() * 200 + 50).toFixed(2),
      PutIV: (Math.random() * 30 + 10).toFixed(2),
    });
  }
  return strikes;
};

// Added explicit widths to optimize tableLayout: "fixed"
const headers = [
  { label: "Gamma", dataKey: "CallGamma", side: "CE", width: "7.5%" },
  { label: "Vega", dataKey: "CallVega", side: "CE", width: "7.5%" },
  { label: "Theta", dataKey: "CallTheta", side: "CE", width: "7.5%" },
  { label: "Delta", dataKey: "CallDelta", side: "CE", width: "7.5%" },
  { label: "Call Price", dataKey: "CallLTP", side: "CE", isLTP: true, width: "8.5%" },
  { label: "IV", dataKey: "CallIV", side: "CE", width: "6.5%" },
  { label: "Strike", dataKey: "StrikePrice", side: "STRIKE", width: "10%" },
  { label: "IV", dataKey: "PutIV", side: "PE", width: "6.5%" },
  { label: "Put Price", dataKey: "PutLTP", side: "PE", isLTP: true, width: "8.5%" },
  { label: "Delta", dataKey: "PutDelta", side: "PE", width: "7.5%" },
  { label: "Theta", dataKey: "PutTheta", side: "PE", width: "7.5%" },
  { label: "Vega", dataKey: "PutVega", side: "PE", width: "7.5%" },
  { label: "Gamma", dataKey: "PutGamma", side: "PE", width: "7.5%" },
];

const STRIKE_COL_INDEX = 6;

const HoverCell = memo(function HoverCell({
  value,
  rowData,
  side,
  isLTP,
  onPick,
}) {
  return (
    <Box
      className="hover-cell"
      sx={{
        position: "relative",
        cursor: "pointer",
        minHeight: { xs: "28px", sm: "24px" },
        padding: { xs: "6px 2px", sm: "4px 0" },
        bgcolor: isLTP ? "rgba(0, 200, 150, 0.04)" : "transparent",
        transition: "background-color 0.15s ease",
        border: "2px solid transparent",
        borderRadius: "6px",
        "&:hover": {
          bgcolor: "rgba(0, 200, 150, 0.08)",
          borderColor: COLORS.TEXT_FIELD_BORDER_COLOR,
        },
        "& .buy-sell-buttons": {
          opacity: 0,
          visibility: "hidden",
          pointerEvents: "none",
          transform: "translate3d(-50%, 4px, 0) scale(0.95)",
          willChange: "transform, opacity",
          transition: "opacity 0.15s ease, transform 0.15s ease, visibility 0.15s",
        },
        "&:hover .buy-sell-buttons": {
          opacity: 1,
          visibility: "visible",
          pointerEvents: "auto",
          transform: "translate3d(-50%, 0, 0) scale(1)",
        },
      }}
    >
      <Box
        className="buy-sell-buttons"
        sx={{
          position: "absolute",
          top: "-28px",
          left: "50%",
          zIndex: 10,
          display: "flex",
          gap: "4px",
          backgroundColor: "rgba(11, 18, 31, 0.95)",
          padding: "2px 4px",
          borderRadius: "6px",
          boxShadow: "0 8px 16px rgba(0, 0, 0, 0.5)",
          border: `1px solid ${COLORS.CARD_BORDER}`,
          backdropFilter: "blur(4px)",
          "& .MuiButton-root": {
            borderRadius: "4px",
            fontWeight: 800,
            p: "2px 8px",
            minWidth: "38px",
            fontSize: "0.65rem",
          },
        }}
      >
        <Button
          variant="contained"
          color="success"
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            onPick("BUY", side, rowData);
          }}
        >
          BUY
        </Button>
        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            onPick("SELL", side, rowData);
          }}
        >
          SELL
        </Button>
      </Box>
      <Typography
        variant="body2"
        sx={{
          fontWeight: isLTP ? 700 : 400,
          color: isLTP ? COLORS.GREEN_SUB_TEXT : COLORS.MAIN_WHITE_TEXT,
          fontSize: { xs: "0.75rem", sm: "0.875rem" },
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
});

const OptionRow = memo(function OptionRow({ data, isATM, onPick }) {
  return (
    <TableRow
      sx={{
        backgroundColor: isATM ? "rgba(0, 200, 150, 0.05)" : "transparent",
        "&:hover": {
          backgroundColor: isATM
            ? "rgba(0, 200, 150, 0.12)"
            : "rgba(255, 255, 255, 0.02)",
        },
        transition: "background-color 0.1s linear",
      }}
    >
      {headers.map((header, index) => {
        const value = data[header.dataKey];

        if (header.side === "STRIKE") {
          return (
            <TableCell
              key={index}
              align="center"
              sx={{
                bgcolor: "#0b121f",
                color: COLORS.GREEN_SUB_TEXT,
                borderColor: COLORS.CARD_BORDER,
                borderLeft: `2px solid ${COLORS.TEXT_FIELD_BORDER_COLOR}`,
                borderRight: `2px solid ${COLORS.TEXT_FIELD_BORDER_COLOR}`,
                p: { xs: "2px", sm: "4px" },
              }}
            >
              <Typography
                fontWeight={700}
                sx={{
                  color: COLORS.GREEN_SUB_TEXT,
                  fontSize: { xs: "0.8rem", sm: "0.9rem" },
                }}
              >
                {data.StrikePrice}
              </Typography>
            </TableCell>
          );
        }

        return (
          <TableCell
            key={index}
            align="center"
            sx={{
              borderColor: COLORS.CARD_BORDER,
              p: { xs: "2px", sm: "4px" },
              position: "relative", 
            }}
          >
            <HoverCell
              value={value}
              rowData={data}
              side={header.side}
              isLTP={header.isLTP}
              onPick={onPick}
            />
          </TableCell>
        );
      })}
    </TableRow>
  );
});

export default function OptionChain() {
  const [stockData] = useState({
    data: {
      data: {
        data: generateDummyData(),
        atmstrike: 24000,
      },
    },
  });

  const [openModal, setOpenModal] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [legsData, setLegsData] = useState([]);
  const [chainOpen, setChainOpen] = useState(true);

  const handlePick = (type, option, data) => {
    setLegsData((prev) => {
      const existingIdx = prev.findIndex(
        (leg) =>
          leg.type === type &&
          leg.option === option &&
          leg.data.StrikePrice === data.StrikePrice
      );
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          lots: (next[existingIdx].lots || 1) + 1,
        };
        return next;
      }
      return [
        ...prev,
        {
          id: `${data.StrikePrice}-${option}-${type}-${Date.now()}`,
          type,
          option,
          data,
          stockName: "NIFTY",
          lots: 1,
        },
      ];
    });
  };

  const stockDataRows = stockData?.data?.data?.data || [];
  const atmStrike = stockData?.data?.data?.atmstrike;

  const rows = useMemo(
    () =>
      stockDataRows.map((row) => ({
        row,
        isATM: atmStrike === row.StrikePrice,
      })),
    [stockDataRows, atmStrike],
  );

  return (
    <Box
      sx={{
        mt: 4,
        borderRadius: "16px",
        border: `rgba(241, 245, 249, 0.06)`,
        background: COLORS.CONTAINER_BOX_BG_COLOR,
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(16px)",
        overflow: "hidden",
      }}
    >
      <Container
        maxWidth={false}
        sx={{
          width: "95% !important",
          maxWidth: "95% !important",
          px: { xs: 1, sm: 2 },
          mx: "auto",
        }}
      >
        {/* Header Section */}
        <Box sx={{ textAlign: "center", pt: { xs: 4, sm: 5 }, mb: { xs: 3, sm: 4 } }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.02em",
              background: COLORS.LOGO_TEXT_COLOR,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 1.5,
              fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.5rem" },
            }}
          >
            Options Chain
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: COLORS.LINK_TEXT_COLOR,
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            }}
          >
            NIFTY Options Chain - Hover on any option to see Buy/Sell buttons
          </Typography>
        </Box>

        {/* 1. Strategy Builder (Now displayed ABOVE Option Chain table details) */}
        <Box sx={{ mb: 4 }}>
          <StrategyBuilder
            legsData={legsData}
            setLegsData={setLegsData}
            spotPrice={atmStrike}
          />
        </Box>

        {/* 2. Collapse/Expand bar */}
        <Box
          onClick={() => setChainOpen((prev) => !prev)}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: COLORS.CARD_BACKGROUND,
            border: `1px solid ${COLORS.CARD_BORDER}`,
            borderBottom: chainOpen
              ? "none"
              : `1px solid ${COLORS.CARD_BORDER}`,
            borderRadius: chainOpen ? "1rem 1rem 0 0" : "1rem",
            px: { xs: 2, sm: 3 },
            py: { xs: 1.5, sm: 2 },
            cursor: "pointer",
            userSelect: "none",
            transition: "all 0.2s ease-in-out",
            "&:hover": {
              borderColor: COLORS.TEXT_FIELD_BORDER_COLOR,
            },
          }}
        >
          <Box sx={{ width: 32 }} />

          <Typography
            sx={{
              color: COLORS.MAIN_WHITE_TEXT,
              fontWeight: 700,
              fontSize: { xs: "0.9rem", sm: "1rem" },
              letterSpacing: "0.02em",
              textAlign: "center",
              flex: 1,
            }}
          >
            {chainOpen ? "Hide Option Chain" : "Show Option Chain"}
          </Typography>

          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setChainOpen((prev) => !prev);
            }}
            sx={{
              color: COLORS.GREEN_SUB_TEXT,
              transform: chainOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          >
            <ExpandMoreIcon size={20} />
          </IconButton>
        </Box>

        {/* 3. Option Chain table */}
        <Box
          sx={{
            maxHeight: chainOpen ? "2500px" : "0px",
            opacity: chainOpen ? 1 : 0,
            overflow: "hidden",
            transition: "max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease",
            mb: 4,
          }}
        >
          <Box sx={{ overflowX: { xs: "auto", lg: "hidden" }, mb: 4 }}>
            <TableContainer
              component={Paper}
              sx={{
                background: COLORS.CARD_BACKGROUND,
                borderRadius: "0 0 1rem 1rem",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
                border: `1px solid ${COLORS.CARD_BORDER}`,
                borderTop: "none",
                overflow: { xs: "auto", lg: "hidden" },
                "& .MuiTableCell-root": {
                  borderBottom: `1px solid ${COLORS.CARD_BORDER}`,
                },
                "& .MuiTable-root": {
                  tableLayout: "fixed",
                  minWidth: { xs: "1150px", lg: "100%" },
                },
              }}
            >
              <Table stickyHeader size="small" aria-label="options chain table">
                <colgroup>
                  {headers.map((header, idx) => (
                    <col key={idx} style={{ width: header.width }} />
                  ))}
                </colgroup>
                <TableHead>
                  <TableRow>
                    {headers.map((header, index) => (
                      <TableCell
                        key={index}
                        align="center"
                        sx={{
                          color: COLORS.LINK_TEXT_COLOR,
                          fontWeight: 700,
                          fontSize: {
                            xs: "0.7rem",
                            sm: "0.75rem",
                            md: "0.8rem",
                          },
                          borderBottom: `2px solid ${COLORS.TEXT_FIELD_BORDER_COLOR}`,
                          borderRight:
                            index === STRIKE_COL_INDEX
                              ? `2px solid ${COLORS.TEXT_FIELD_BORDER_COLOR}`
                              : `1px solid ${COLORS.CARD_BORDER}`,
                          borderLeft:
                            index === STRIKE_COL_INDEX
                              ? `2px solid ${COLORS.TEXT_FIELD_BORDER_COLOR}`
                              : "inherit",
                          p: { xs: "8px 2px", sm: "12px 4px" },
                          whiteSpace: "nowrap",
                          background: "#050913",
                        }}
                      >
                        {header.label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {rows.map(({ row, isATM }) => (
                    <OptionRow
                      key={row.StrikePrice}
                      data={row}
                      isATM={isATM}
                      onPick={handlePick}
                    />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>

        <NoOfLots
          openModal={openModal}
          modalData={modalData}
          setOpenModal={setOpenModal}
          setLegsData={setLegsData}
          legsData={legsData}
        />
      </Container>
    </Box>
  );
}