export function getWeekday(dateStr) {
  const dateObj = new Date(dateStr);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[dateObj.getDay()];
}

export function addMinutesToTime(timeStr, minutesToAdd) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  
  // Convert total time to minutes, add the offset, and handle 24-hour wrapping
  let totalMinutes = hours * 60 + minutes + minutesToAdd;
  totalMinutes = (totalMinutes + 1440) % 1440; // 1440 mins in a day handles negative wraps too

  const newH = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const newM = String(totalMinutes % 60).padStart(2, "0");
  
  return `${newH}:${newM}`;
}

export function formatDateForCSV(dateStr) {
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