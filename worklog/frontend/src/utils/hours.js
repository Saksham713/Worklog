// Mirrors backend/src/utils/hours.js so the UI can show a live total while
// typing, before the server recomputes the authoritative value on save.
export const calculateDailyHours = (inTime, outTime) => {
  if (!inTime || !outTime) return 0;
  const [inH, inM] = inTime.split(":").map(Number);
  const [outH, outM] = outTime.split(":").map(Number);
  if ([inH, inM, outH, outM].some(Number.isNaN)) return 0;
  const diff = outH * 60 + outM - (inH * 60 + inM);
  if (diff <= 0) return 0;
  return Math.round((diff / 60) * 100) / 100;
};

export const calculateWeeklyTotal = (rows) =>
  Math.round(rows.reduce((sum, r) => sum + (Number(r.totalHours) || 0), 0) * 100) / 100;

export const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

export const dayLabel = (day) => day.charAt(0) + day.slice(1).toLowerCase();
