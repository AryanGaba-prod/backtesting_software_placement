// const fs = require("fs");
// const readline = require("readline");

import fs from "fs"
import readline from "readline"

async function extractDataBetweenTime(filePath, startTime, endTime) {
  // console.log(filePath,startTime,endTime)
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
    // Split line by commas but preserve quoted values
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
    result.push(current.trim()); // last value
    return result;
  };

  for await (const rawLine of rl) {
    const line = rawLine.trim();

    if (!isCollecting && line.startsWith(startTime)) {
      if (firstline === "") {
        firstline = line;
      }
      isCollecting = true;
      continue;
    }

    if (isCollecting && line.startsWith(endTime)) {
      break;
    }

    if (isCollecting) {
      if (headers.length === 0) {
        // Get combined header and split into individual headers
        headers = line.split(",").map((h) => h.trim());
        headers.forEach((h) => (columns[h] = []));
      } else if (line !== "null" && line !== "") {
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

  // console.log(firstline);

  // return columns;
  return { firstline, data: columns };
}

// Helper
function parseNumber(value) {
  if (!value || value === "-" || value.trim() === "") return null;
  const num = Number(value.replace(/,/g, ""));
  return isNaN(num) ? value : num;
}

export default extractDataBetweenTime;
