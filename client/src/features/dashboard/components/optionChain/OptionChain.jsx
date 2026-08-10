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
import NoOfLots from "./modals/NoOfLots";
import { COLORS } from "../../../../constants/colors";

// ONLY headers that match your API dataset, organized CE -> STRIKE -> PE
const headers = [
  { label: "OI", dataKey: "CallOI", side: "CE", isNumber: true, width: "10%" },
  { label: "IV", dataKey: "CallIV", side: "CE", isIV: true, width: "8%" },
  { label: "LTP", dataKey: "CallLTP", side: "CE", isLTP: true, width: "10%" },
  {
    label: "Delta",
    dataKey: "CallDelta",
    side: "CE",
    isDelta: true,
    width: "9%",
  },
  { label: "Strike", dataKey: "StrikePrice", side: "STRIKE", width: "12%" },
  {
    label: "Delta",
    dataKey: "PutDelta",
    side: "PE",
    isDelta: true,
    width: "9%",
  },
  { label: "LTP", dataKey: "PutLTP", side: "PE", isLTP: true, width: "10%" },
  { label: "IV", dataKey: "PutIV", side: "PE", isIV: true, width: "8%" },
  { label: "OI", dataKey: "PutOI", side: "PE", isNumber: true, width: "10%" },
];

const STRIKE_COL_INDEX = 4;

// Safely format numerical values based on header metadata
const formatValue = (value, header) => {
  if (value === null || value === undefined) return "-";

  const num = Number(value);
  if (isNaN(num)) return "-";

  if (header.isDelta) {
    return num.toFixed(2);
  }

  if (header.isIV) {
    return `${num.toFixed(2)}`;
  }

  if (header.isLTP) {
    return num.toFixed(2);
  }

  if (header.isNumber) {
    return num.toLocaleString("en-IN");
  }

  return value;
};

// Converts the columnar payload arrays into individual row objects
const transformColumnarToRows = (dataObj) => {

  if (!dataObj) return [];

  const raw =
    dataObj?.data?.data?.data ||
    dataObj?.data?.data ||
    dataObj?.data ||
    dataObj;

  const strikesArray = raw?.Strikes || raw?.StrikePrice || raw?.strikes || [];

  if (!Array.isArray(strikesArray) || strikesArray.length === 0) {
    return [];
  }

  return strikesArray.map((strike, idx) => {
    const row = { StrikePrice: strike };

    Object.keys(raw).forEach((key) => {
      if (Array.isArray(raw[key])) {
        row[key] = raw[key][idx] ?? null;
      }
    });

    return row;
  });
};

const HoverCell = memo(function HoverCell({
  value,
  rowData,
  side,
  isLTP,
  header,
  onPick,
}) {
  const displayValue = formatValue(value, header);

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
          transition:
            "opacity 0.15s ease, transform 0.15s ease, visibility 0.15s",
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
        {displayValue}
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
              header={header}
              onPick={onPick}
            />
          </TableCell>
        );
      })}
    </TableRow>
  );
});

export default function OptionChain({
  legsData = [],
  setLegsData,
  onPickOption,
  atmStrike,
  stockData,
}) {
  const [openModal, setOpenModal] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [chainOpen, setChainOpen] = useState(true);

  // Handles Buy/Sell click and sets modal parameters
  const handlePickOption = (type, option, rowData) => {
    const payload = {
      id: `${rowData.StrikePrice}-${option}-${type}-${Date.now()}`,
      type,
      option,
      data: rowData,
      stockName: "NIFTY",
    };

    setModalData(payload);
    setOpenModal(true);

    // if (onPickOption) {
    //   onPickOption(payload);
    // }
  };

  const rows = useMemo(() => {
    const formattedRows = transformColumnarToRows(stockData?.data);
    return formattedRows.map((row) => ({
      row,
      isATM: Number(atmStrike) === Number(row.StrikePrice),
    }));
  }, [stockData, atmStrike]);

  return (
    <>
      <Box
        sx={{
          mt: 4,
          borderRadius: "16px",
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
          <Box
            sx={{
              textAlign: "center",
              pt: { xs: 4, sm: 5 },
              mb: { xs: 3, sm: 4 },
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                background: COLORS.LOGO_TEXT_COLOR,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                mb: 1.5,
                fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.5rem" },
              }}
            >
              Options Chain
            </Typography>
          </Box>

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
            }}
          >
            <Box sx={{ width: 32 }} />
            <Typography
              sx={{
                color: COLORS.MAIN_WHITE_TEXT,
                fontWeight: 700,
                fontSize: { xs: "0.9rem", sm: "1rem" },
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

          <Box
            sx={{
              maxHeight: chainOpen ? "2500px" : "0px",
              opacity: chainOpen ? 1 : 0,
              overflow: "hidden",
              transition: "max-height 0.3s ease, opacity 0.2s ease",
              mb: 4,
            }}
          >
            <TableContainer
              component={Paper}
              sx={{
                background: COLORS.CARD_BACKGROUND,
                borderRadius: "0 0 1rem 1rem",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
                border: `1px solid ${COLORS.CARD_BORDER}`,
                borderTop: "none",
                overflowX: "auto",
                "& .MuiTableCell-root": {
                  borderBottom: `1px solid ${COLORS.CARD_BORDER}`,
                },
              }}
            >
              <Table stickyHeader size="small">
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
                      key={row?.StrikePrice}
                      data={row}
                      isATM={isATM}
                      onPick={handlePickOption}
                    />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Container>
      </Box>
      <NoOfLots
        openModal={openModal}
        modalData={modalData}
        setOpenModal={setOpenModal}
        setLegsData={setLegsData}
        legsData={legsData}
      />
    </>
  );
}
