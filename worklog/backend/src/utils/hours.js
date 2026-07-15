// Time strings are stored as 24-hour "HH:MM", e.g. "09:30", "18:00".
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const isValidTime = (value) => typeof value === "string" && TIME_REGEX.test(value);

// Converts "HH:MM" to total minutes since midnight.
const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

// Returns hours worked (rounded to 2 decimals) for a single day given
// in-time and out-time strings. Returns 0 if either is missing/invalid,
// or if out-time is not after in-time.
const calculateDailyHours = (inTime, outTime) => {
  if (!isValidTime(inTime) || !isValidTime(outTime)) return 0;
  const diffMinutes = toMinutes(outTime) - toMinutes(inTime);
  if (diffMinutes <= 0) return 0;
  return Math.round((diffMinutes / 60) * 100) / 100;
};

// Sums an array of attendance rows ({ totalHours }) into a weekly total.
const calculateWeeklyTotal = (attendanceRows) =>
  Math.round(
    attendanceRows.reduce((sum, row) => sum + (Number(row.totalHours) || 0), 0) * 100
  ) / 100;

module.exports = { isValidTime, calculateDailyHours, calculateWeeklyTotal };
