import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import extractDataBetweenTime from "../utils/FetchCsvData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_PATH = path.join(__dirname, "../assets");

// const BASE_PATH = "C:/Users/LENOVO/Desktop/BackTesting Data";

// Helper to get weekday abbreviation from date string
function getWeekday(dateStr) {
  const dateObj = new Date(dateStr);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[dateObj.getDay()];
}

// Helper to add minutes to HH:MM string
function addMinutesToTime(timeStr, minutesToAdd) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  date.setMinutes(date.getMinutes() + minutesToAdd);
  const newH = String(date.getHours()).padStart(2, "0");
  const newM = String(date.getMinutes()).padStart(2, "0");
  return `${newH}:${newM}`;
}

function formatDateForCSV(dateStr) {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, "0");
  const month = months[d.getMonth()];
  const year = d.getFullYear();

  return `${day}-${month}-${year}`;
}

export const getStockData = async (req, res, next) => {
  try {
    const { stockName, expiry, date, time } = req.body;

    if (!stockName || !expiry || !date || !time) {
      return res.status(400).json({
        error: "stockName, expiry, date and time are required",
      });
    }

    const year = expiry.slice(-4);

    const filePath = path.join(
      BASE_PATH,
      stockName.toUpperCase(),
      year,
      `${expiry}.csv`
    );

    console.log(filePath)

    // Convert date into required CSV format: "16-May-2024"
    const formattedDate = formatDateForCSV(date);
    const weekday = getWeekday(date); // e.g. "Thu"

    // Build correct CSV matching strings
    const startTimeStr = `Time : ${weekday} ${formattedDate} ${time}`;
    const endTimeStr = `Time : ${weekday} ${formattedDate} ${addMinutesToTime(
      time,
      5
    )}`;

    const { firstline, data } = await extractDataBetweenTime(
      filePath,
      startTimeStr,
      endTimeStr
    );

    return res.json({
      firstline,
      data,
    });
  } catch (err) {
    console.error("Error reading CSV:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

export const getAllStocks = async (req, res, next) => {
  try {
    const folder = path.join(BASE_PATH);

    // This reads ONLY the names of files, not their contents
    const files = fs.readdirSync(folder);
    console.log(files);
    // Remove file extensions → "SBIN.json" → "SBIN"
    const names = files.map((f) => path.parse(f).name);

    res.json(names);
  } catch (err) {
    next(err);
  }
};

export const getAllExpiries = async (req, res, next) => {
  try {
    const stockName = req.params.stockName.toUpperCase();
    const stockPath = path.join(BASE_PATH, stockName);

    // Read all year folders (e.g. 2023, 2024)
    const yearFolders = fs.readdirSync(stockPath).filter((f) => {
      return fs.statSync(path.join(stockPath, f)).isDirectory();
    });

    let expiries = [];

    // Loop through each year folder
    for (const year of yearFolders) {
      const yearPath = path.join(stockPath, year);

      // Read CSV files inside each year folder
      const files = fs
        .readdirSync(yearPath)
        .filter((file) => file.endsWith(".csv"));

      // Remove .csv to get pure expiry name
      const cleanNames = files.map((file) => path.parse(file).name);

      expiries.push(...cleanNames);
    }

    // ✅ Sort by real date (DDMONYYYY)
    const monthMap = {
      JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
      JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
    };

    const parseDate = (str) => {
      const day = parseInt(str.slice(0, 2));
      const mon = monthMap[str.slice(2, 5).toUpperCase()];
      const year = parseInt(str.slice(5));
      return new Date(year, mon, day);
    };

    expiries.sort((a, b) => parseDate(a) - parseDate(b));

    return res.json(expiries);
  } catch (err) {
    next(err);
  }
};

export const dateRange = async (req, res, next) => {
  try {
    const { stockName, expiry } = req.params;
    const year = expiry.slice(-4);

    const filePath = path.join(
      BASE_PATH,
      stockName.toUpperCase(),
      year,
      `${expiry}.csv`
    );

    const fileContent = fs.readFileSync(filePath, "utf8");
    const firstLine = fileContent.split("\n")[0].trim();

    // Extract "30-Nov-2023" from the line
    const extractDate = firstLine.match(/\d{2}-[A-Za-z]{3}-\d{4}/);
    const onlyDate = extractDate ? extractDate[0] : null;

    return res.json({ date: onlyDate });
  } catch (err) {
    next(err);
  }
};