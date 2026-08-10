import fs from "fs";
import readline from "readline";

// Normalizes month abbreviation mismatches for comparison purposes only —
// doesn't change what's actually in the file, just how we match against it.
function normalizeMonthAbbrev(str) {
  return str.replace(/SEPT/i, "Sep");
}

export default async function extractDataBetweenTime(filePath, startTime, endTime) {
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let isCollecting = false;
  let headers = [];
  const columns = {};
  let firstline = "";

  // Normalize the caller-provided boundaries once, up front
  const normalizedStartTime = normalizeMonthAbbrev(startTime);
  const normalizedEndTime = normalizeMonthAbbrev(endTime);

  const parseCsvLine = (line) => {
    const result = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"' && line[i + 1] !== '"') {
        inQuotes = !inQuotes;
        continue;
      }

      if (char === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  for await (const rawLine of rl) {
    const line = rawLine.trim();
    if (!line) continue;

    // Normalize each file line the same way before comparing —
    // "SEPT" in the file now matches "SEP" in your startTime/endTime
    const normalizedLine = normalizeMonthAbbrev(line);

    if (isCollecting && normalizedLine.startsWith(normalizedEndTime)) {
      break;
    }

    if (!isCollecting && normalizedLine.startsWith(normalizedStartTime)) {
      if (firstline === "") {
        firstline = line; // keep the ORIGINAL line (with "SEPT") for display/output
      }
      isCollecting = true;
      continue;
    }

    if (isCollecting) {
      if (normalizedLine.startsWith("Time :") && !normalizedLine.startsWith(normalizedStartTime)) {
        break;
      }

      if (headers.length === 0) {
        headers = line.split(",").map((h) => h.trim());
        headers.forEach((h) => (columns[h] = []));
      } else if (line !== "null") {
        const values = parseCsvLine(line);
        headers.forEach((h, idx) => {
          columns[h].push(parseNumber(values[idx]));
        });
      }
    }
  }

  if (!headers.length) {
    throw new Error(`No data found between ${startTime} and ${endTime}.`);
  }

  return { firstline, data: columns };
}

function parseNumber(value) {
  if (!value || value === "-" || value.trim() === "") return null;
  const num = Number(value.replace(/,/g, ""));
  return isNaN(num) ? value : num;
}