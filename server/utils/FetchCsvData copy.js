import fs from "fs";
import readline from "readline";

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
    if (!line) continue; // Skip empty lines

    // GUARD 1: If we reached the exact endTime string, stop immediately
    if (isCollecting && line.startsWith(endTime)) {
      break;
    }

    // START TRIGGER: Found the start timestamp header
    if (!isCollecting && line.startsWith(startTime)) {
      if (firstline === "") {
        firstline = line;
      }
      isCollecting = true;
      continue; // Skip the "Time :" header line itself
    }

    // DATA COLLECTION ZONE
    if (isCollecting) {
      // GUARD 2: Safety exit — if we encounter ANY new "Time :" section 
      // header that isn't our startTime, stop collecting!
      if (line.startsWith("Time :") && !line.startsWith(startTime)) {
        break;
      }

      // First line after "Time :" contains the table headers (Strike, CallOI, PutOI, etc.)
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

// Helper
function parseNumber(value) {
  if (!value || value === "-" || value.trim() === "") return null;
  const num = Number(value.replace(/,/g, ""));
  return isNaN(num) ? value : num;
}