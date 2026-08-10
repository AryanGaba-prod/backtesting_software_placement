import { z } from "zod";

// Reusable primitives
const stockName = z
  .string({ required_error: "Stock name is required" })
  .trim()
  .min(1, "Stock name is required")
  .toUpperCase();

const expiry = z
  .string({ required_error: "Expiry date is required" })
  .trim()
  .min(1, "Expiry date is required")
  // Validates standard expiry format ending in a 4-digit year (e.g., "16MAY2024" or "16-May-2024")
  .regex(/^.+\d{4}$/, "Expiry must end with a 4-digit year");

const date = z
  .string({ required_error: "Date is required" })
  .trim()
  .min(1, "Date is required")
  // Ensures standard YYYY-MM-DD format
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

const time = z
  .string({ required_error: "Time is required" })
  .trim()
  .min(1, "Time is required")
  // Validates HH:MM format (24-hour clock)
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:MM format (e.g., 09:15)");

// 1. Schema for POST / (getStockData)
export const getStockDataSchema = z.object({
  stockName,
  expiry,
  date,
  time,
});
