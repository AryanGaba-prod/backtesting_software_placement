import React, { useState, useMemo, useCallback, memo } from "react";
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
  Tooltip as MuiTooltip,
} from "@mui/material";
import {
  ChevronDown as ExpandMoreIcon,
  ArrowUpCircle,
  ArrowDownCircle,
  Pencil as EditIcon,
} from "lucide-react";
import { COLORS } from "../../../../constants/colors";
import StrategyPayoffSection, {
  MetricPill,
} from "../../../../helper/StrategyPayoffSection";
import {
  fmt,
  fmtSigned,
  legLTP,
  legPnL,
  legGreekContribution,
  DEFAULT_LOT_SIZE,
  computeTotals,
} from "../../../../helper/OptionsCalc";
import EditPositionModal from "../../modals/EditPositionModal";

// -----------------------------------------------------------------------
// LegRow Component
// -----------------------------------------------------------------------
const LegRow = memo(function LegRow({ leg, setIsEditing, setEditModalData }) {
  const pnl = legPnL(leg);
  const pnlPositive = pnl >= 0;
  const isBuy = leg.type === "BUY";

  // Checks leg.status property or falls back to PnL status
  const isStatusGreen = leg.status
    ? ["PROFIT", "ACTIVE", "OPEN"].includes(String(leg.status).toUpperCase())
    : pnlPositive;

  return (
    <TableRow
      sx={{
        "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.02)" },
        transition: "background-color 0.1s linear",
      }}
    >
      {/* 1. Side */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 1,
            py: 0.25,
            borderRadius: "6px",
            fontWeight: 800,
            fontSize: { xs: "0.65rem", sm: "0.7rem" },
            color: isBuy ? "#22c55e" : "#ef4444",
            bgcolor: isBuy ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
          }}
        >
          {isBuy ? <ArrowUpCircle size={12} /> : <ArrowDownCircle size={12} />}
          {leg.type}
        </Box>
      </TableCell>

      {/* 2. Strike */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          bgcolor: "#0b121f",
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          fontWeight={700}
          sx={{
            color: COLORS.GREEN_SUB_TEXT,
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {leg.data?.StrikePrice ?? leg.strike}
        </Typography>
        <Typography sx={{ color: COLORS.LINK_TEXT_COLOR, fontSize: "0.65rem" }}>
          {leg.option}
        </Typography>
      </TableCell>

      {/* 3. Entry */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {fmt(leg.entryPrice)}
        </Typography>
      </TableCell>

      {/* 4. LTP */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {fmt(legLTP(leg))}
        </Typography>
      </TableCell>

      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {leg?.exitPrice}
        </Typography>
      </TableCell>

      {/* 5. Lots */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "4px 2px", sm: "6px 4px" },
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.5,
          }}
        >
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "rgba(255, 255, 255, 0.03)",
              border: `1px solid ${COLORS.CARD_BORDER}`,
              borderRadius: "6px",
              minWidth: "40px",
              height: "26px",
              px: 1,
              userSelect: "none",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: COLORS.MAIN_WHITE_TEXT,
                fontSize: "0.8rem",
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              {leg.lots}
            </Typography>
          </Box>
        </Box>
      </TableCell>

      {/* 6-9. Greeks */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.7rem", sm: "0.8rem" },
          }}
        >
          {fmt(legGreekContribution(leg, "Delta"))}
        </Typography>
      </TableCell>

      {/* 7. OI */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
          display: { xs: "none", md: "table-cell" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.7rem", sm: "0.8rem" },
          }}
        >
          {(leg.option === "CE"
            ? leg.data.CallOI
            : leg.data.PutOI
          )?.toLocaleString("en-IN") ?? "—"}
        </Typography>
      </TableCell>

      {/* 8. IV */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
          display: { xs: "none", md: "table-cell" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.7rem", sm: "0.8rem" },
          }}
        >
          {(leg.option === "CE" ? leg.data.CallIV : leg.data.PutIV)?.toFixed(
            2,
          ) ?? "—"}
          
        </Typography>
      </TableCell>

      {/* 10. PnL */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          fontWeight={700}
          sx={{
            color: pnlPositive ? COLORS.GREEN_SUB_TEXT : "#f87171",
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {fmtSigned(pnl, 0)}
        </Typography>
      </TableCell>

      {/* 11. Status */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        {(() => {
          const isClosed = Number(leg?.exitPrice) > 0;

          // Determine dynamic title text
          const statusText = isClosed
            ? "Closed"
            : leg.status || (isStatusGreen ? "Profit" : "Loss");

          // Determine indicator dot color (Gray for Closed, Green for Profit, Red for Loss)
          const dotColor = isClosed
            ? "#94a3b8"
            : isStatusGreen
              ? "#22c55e"
              : "#ef4444";

          const dotGlow = isClosed
            ? "0 0 6px rgba(148, 163, 184, 0.4)"
            : isStatusGreen
              ? "0 0 8px rgba(34, 197, 94, 0.6)"
              : "0 0 8px rgba(239, 68, 68, 0.6)";

          return (
            <MuiTooltip title={`Status: ${statusText}`}>
              <Box
                sx={{
                  display: "inline-block",
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  backgroundColor: dotColor,
                  boxShadow: dotGlow,
                  transition: "all 0.2s ease",
                }}
              />
            </MuiTooltip>
          );
        })()}
      </TableCell>

      {/* 12. Edit Action */}
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "4px 2px", sm: "6px 4px" },
        }}
      >
        <MuiTooltip title="Edit leg">
          <IconButton
            size="small"
            onClick={() => {
              setEditModalData(leg);
              setIsEditing(true);
            }}
            sx={{
              color: COLORS.LINK_TEXT_COLOR || "#94a3b8",
              "&:hover": { color: "#00C896" },
            }}
          >
            <EditIcon size={16} />
          </IconButton>
        </MuiTooltip>
      </TableCell>
    </TableRow>
  );
});

// -----------------------------------------------------------------------
// Main Component
// -----------------------------------------------------------------------
export default function StrategyBuilder({
  legsData = [],
  setLegsData,
  strategyMeta = {},
}) {
  const [chainOpen, setChainOpen] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editModalData, setEditModalData] = useState({});

  const {
    expiry: expiryDate,
    futuresPrice,
    lotSize: metaLotSize,
    iv,
  } = strategyMeta;

  const effectiveLotSize = metaLotSize || null;

  // Preserve raw fields while assigning fallbacks
  const legs = useMemo(
    () =>
      (legsData || []).map((raw, idx) => ({
        ...raw,
        id:
          raw.id ?? `${raw.data?.StrikePrice}-${raw.option}-${raw.type}-${idx}`,
        type: raw.type,
        option: raw.option,
        data: raw.data,
        entryPrice: raw.entryPrice ?? legLTP(raw),
        lots: raw.lots ?? 1,
        lotSize: raw.lotSize ?? effectiveLotSize,
      })),
    [legsData, effectiveLotSize],
  );

  const spot = useMemo(() => {
    if (futuresPrice) return Number(futuresPrice);
    return legs[0] ? Number(legs[0].data?.StrikePrice ?? legs[0].strike) : 0;
  }, [futuresPrice, legs]);

  const totals = useMemo(() => computeTotals(legs), [legs]);

  // Handler for modifying leg from EditPositionModal
  const handleModifyLeg = useCallback(
    (updatedLeg) => {
      setLegsData((prev) =>
        prev.map((raw, idx) => {
          const rawId =
            raw.id ??
            `${raw.data?.StrikePrice}-${raw.option}-${raw.type}-${idx}`;
          if (rawId === updatedLeg.id) {
            return {
              ...raw,
              option: updatedLeg.option,
              type: updatedLeg.type,
              lots: updatedLeg.lots,
              entryPrice: updatedLeg.entryPrice,
              exitPrice: updatedLeg.exitPrice,
            };
          }
          return raw;
        }),
      );
      setIsEditing(false);
      setEditModalData({});
    },
    [setLegsData],
  );

  // Handler for deleting leg from EditPositionModal
  const handleDeleteLeg = useCallback(
    (targetId) => {
      setLegsData((prev) =>
        prev.filter((raw, idx) => {
          const rawId =
            raw.id ??
            `${raw.data?.StrikePrice}-${raw.option}-${raw.type}-${idx}`;
          return rawId !== targetId;
        }),
      );
      setIsEditing(false);
      setEditModalData({});
    },
    [setLegsData],
  );

  const hasLegs = legs.length > 0;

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
        <Box
          sx={{
            textAlign: "center",
            pt: { xs: 4, sm: 5 },
            mb: { xs: 3, sm: 4 },
          }}
        >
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
            Strategy Builder
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: COLORS.LINK_TEXT_COLOR,
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            }}
          >
            {hasLegs
              ? `${legs.length} leg${legs.length > 1 ? "s" : ""} • Buy/Sell from the Option Chain to add more`
              : "Buy or Sell options from the Option Chain above to build a strategy"}
          </Typography>

          {hasLegs &&
            (expiryDate || futuresPrice || effectiveLotSize || iv) && (
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: { xs: 1, sm: 2 },
                  mt: 2,
                }}
              >
                {expiryDate && (
                  <Typography
                    sx={{ color: COLORS.LINK_TEXT_COLOR, fontSize: "0.75rem" }}
                  >
                    Expiry:{" "}
                    <b style={{ color: COLORS.MAIN_WHITE_TEXT }}>
                      {expiryDate}
                    </b>
                  </Typography>
                )}
                {futuresPrice != null && (
                  <Typography
                    sx={{ color: COLORS.LINK_TEXT_COLOR, fontSize: "0.75rem" }}
                  >
                    Futures:{" "}
                    <b style={{ color: COLORS.MAIN_WHITE_TEXT }}>
                      {fmt(futuresPrice)}
                    </b>
                  </Typography>
                )}
                {effectiveLotSize && (
                  <Typography
                    sx={{ color: COLORS.LINK_TEXT_COLOR, fontSize: "0.75rem" }}
                  >
                    Lot Size:{" "}
                    <b style={{ color: COLORS.MAIN_WHITE_TEXT }}>
                      {effectiveLotSize}
                    </b>
                  </Typography>
                )}
                {iv != null && (
                  <Typography
                    sx={{ color: COLORS.LINK_TEXT_COLOR, fontSize: "0.75rem" }}
                  >
                    IV:{" "}
                    <b style={{ color: COLORS.MAIN_WHITE_TEXT }}>{fmt(iv)}</b>
                  </Typography>
                )}
              </Box>
            )}
        </Box>

        <Box
          onClick={() => setChainOpen((prev) => !prev)}
          sx={{
            display: "flex",
            alignItems: "center",
            justify: "space-between",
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
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR },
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
            {chainOpen ? "Hide Strategy" : "Show Strategy"}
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
            maxHeight: chainOpen ? "3200px" : "0px",
            opacity: chainOpen ? 1 : 0,
            overflow: "hidden",
            transition:
              "max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease",
            mb: 4,
          }}
        >
          <Box
            sx={{
              background: COLORS.CARD_BACKGROUND,
              border: `1px solid ${COLORS.CARD_BORDER}`,
              borderTop: "none",
              borderRadius: "0 0 1rem 1rem",
              p: { xs: 1.5, sm: 2.5 },
            }}
          >
            {!hasLegs ? (
              <Box sx={{ textAlign: "center", py: { xs: 4, sm: 6 } }}>
                <Typography
                  sx={{
                    color: COLORS.LINK_TEXT_COLOR,
                    fontSize: { xs: "0.85rem", sm: "0.95rem" },
                  }}
                >
                  No legs yet — hover a strike in the Option Chain and hit Buy
                  or Sell.
                </Typography>
              </Box>
            ) : (
              <>
                <Box sx={{ overflowX: "auto", mb: { xs: 3, sm: 4 } }}>
                  <TableContainer
                    component={Paper}
                    sx={{
                      background: "transparent",
                      boxShadow: "none",
                      border: `1px solid ${COLORS.CARD_BORDER}`,
                      borderRadius: "0.75rem",
                      "& .MuiTableCell-root": {
                        borderBottom: `1px solid ${COLORS.CARD_BORDER}`,
                      },
                      "& .MuiTable-root": { minWidth: "680px" },
                    }}
                  >
                    <Table size="small" aria-label="strategy legs table">
                      <TableHead>
                        <TableRow>
                          {[
                            "Side",
                            "Strike",
                            "Entry",
                            "LTP",
                            "Exit",
                            "Lots",
                            "Delta",
                            "OI",
                            "IV",
                            "PnL",
                            "Status",
                            "Edit",
                          ].map((h, i) => (
                            <TableCell
                              key={h + i}
                              align="center"
                              sx={{
                                color: COLORS.LINK_TEXT_COLOR,
                                fontWeight: 700,
                                fontSize: { xs: "0.65rem", sm: "0.75rem" },
                                borderBottom: `2px solid ${COLORS.TEXT_FIELD_BORDER_COLOR}`,
                                p: { xs: "6px 2px", sm: "10px 4px" },
                                whiteSpace: "nowrap",
                                background: "#050913",
                                display: ["OI", "IV"].includes(h)
                                  ? { xs: "none", md: "table-cell" }
                                  : "table-cell",
                              }}
                            >
                              {h}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {legs.map((leg) => (
                          <LegRow
                            key={leg.id}
                            leg={leg}
                            setIsEditing={setIsEditing}
                            setEditModalData={setEditModalData}
                          />
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: { xs: 1, sm: 1.5 },
                    mb: { xs: 2, sm: 3 },
                  }}
                >
                  <MetricPill label="Delta" value={fmt(totals.delta)} />
                  <MetricPill
                    label="Net PnL"
                    value={fmtSigned(totals.pnl, 0)}
                    tone={totals.pnl >= 0 ? "up" : "down"}
                  />
                </Box>

                <StrategyPayoffSection
                  legs={legs}
                  spot={spot}
                  expiryDate={expiryDate}
                />
              </>
            )}
          </Box>
        </Box>
      </Container>

      {/* Edit Modal Connection */}
      {isEditing && (
        <EditPositionModal
          open={isEditing}
          onClose={() => {
            setIsEditing(false);
            setEditModalData({});
          }}
          leg={editModalData}
          onModify={handleModifyLeg}
          onDelete={handleDeleteLeg}
        />
      )}
    </Box>
  );
}
