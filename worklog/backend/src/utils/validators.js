const ApiError = require("./ApiError");
const { isValidTime } = require("./hours");

const VALID_DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

// Throws a 400 ApiError if any required field on `body` is missing/empty.
const requireFields = (body, fields) => {
  const missing = fields.filter((f) => {
    const value = body[f];
    return value === undefined || value === null || value === "";
  });
  if (missing.length) {
    throw new ApiError(400, `Missing required field(s): ${missing.join(", ")}`);
  }
};

const isValidDate = (value) => {
  if (!value) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
};

// Validates the core Weekly Diary fields (tasks, activities, dates, etc.)
const validateWeeklyLogPayload = (body) => {
  requireFields(body, [
    "weekNumber",
    "dateFrom",
    "dateTo",
    "tasksAssigned",
    "activitiesPerformed",
  ]);

  if (!Number.isInteger(Number(body.weekNumber)) || Number(body.weekNumber) < 1) {
    throw new ApiError(400, "weekNumber must be a positive integer");
  }
  if (!isValidDate(body.dateFrom) || !isValidDate(body.dateTo)) {
    throw new ApiError(400, "dateFrom and dateTo must be valid dates");
  }
  if (new Date(body.dateFrom) > new Date(body.dateTo)) {
    throw new ApiError(400, "dateFrom must be before or equal to dateTo");
  }
};

// Validates an array of up to 6 attendance rows (Mon-Sat).
const validateAttendancePayload = (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new ApiError(400, "attendance must be a non-empty array");
  }
  const seenDays = new Set();
  rows.forEach((row) => {
    if (!VALID_DAYS.includes(row.day)) {
      throw new ApiError(400, `Invalid day: ${row.day}`);
    }
    if (seenDays.has(row.day)) {
      throw new ApiError(400, `Duplicate attendance row for ${row.day}`);
    }
    seenDays.add(row.day);
    if (row.inTime && !isValidTime(row.inTime)) {
      throw new ApiError(400, `Invalid inTime for ${row.day}, expected HH:MM`);
    }
    if (row.outTime && !isValidTime(row.outTime)) {
      throw new ApiError(400, `Invalid outTime for ${row.day}, expected HH:MM`);
    }
  });
};

module.exports = {
  VALID_DAYS,
  requireFields,
  isValidDate,
  validateWeeklyLogPayload,
  validateAttendancePayload,
};
