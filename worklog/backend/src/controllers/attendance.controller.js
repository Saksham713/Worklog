const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { validateAttendancePayload } = require("../utils/validators");
const { calculateDailyHours, calculateWeeklyTotal } = require("../utils/hours");
const { loadLogOrThrow, FULL_INCLUDE } = require("./weeklyLog.controller");

// GET /api/weekly-logs/:id/attendance
const getAttendance = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req);
  res.json({
    success: true,
    data: { attendance: log.attendance, totalHours: calculateWeeklyTotal(log.attendance) },
  });
});

// PUT /api/weekly-logs/:id/attendance
// Bulk upsert of the Mon-Sat rows (this is how the frontend saves the
// Weekly Attendance Log tab). Recomputes totalHours server-side so a
// tampered client value is never trusted.
const upsertAttendance = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req, { forWrite: true });
  if (log.status !== "DRAFT") {
    throw new ApiError(400, "Attendance can only be edited while the log is a draft.");
  }

  const rows = req.body.attendance;
  validateAttendancePayload(rows);

  const saved = await prisma.$transaction(
    rows.map((row) =>
      prisma.attendance.upsert({
        where: { weeklyLogId_day: { weeklyLogId: log.id, day: row.day } },
        create: {
          weeklyLogId: log.id,
          day: row.day,
          date: row.date ? new Date(row.date) : null,
          inTime: row.inTime || null,
          outTime: row.outTime || null,
          totalHours: calculateDailyHours(row.inTime, row.outTime),
          taskDescription: row.taskDescription || null,
        },
        update: {
          date: row.date ? new Date(row.date) : null,
          inTime: row.inTime || null,
          outTime: row.outTime || null,
          totalHours: calculateDailyHours(row.inTime, row.outTime),
          taskDescription: row.taskDescription || null,
        },
      })
    )
  );

  res.json({
    success: true,
    message: "Attendance saved.",
    data: { attendance: saved, totalHours: calculateWeeklyTotal(saved) },
  });
});

// POST /api/weekly-logs/:id/signature
// Saves a drawn (base64 PNG data URL) or uploaded signature image for one
// of the three signatory roles: SUPERVISOR (diary), STUDENT or MENTOR
// (attendance log).
const saveSignature = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req, { forWrite: true });
  if (log.status !== "DRAFT") {
    throw new ApiError(400, "Signatures can only be added while the log is a draft.");
  }

  const { role, type, imageData } = req.body;
  if (!["SUPERVISOR", "STUDENT", "MENTOR"].includes(role)) {
    throw new ApiError(400, "role must be SUPERVISOR, STUDENT, or MENTOR");
  }
  if (!["DRAWN", "UPLOADED"].includes(type)) {
    throw new ApiError(400, "type must be DRAWN or UPLOADED");
  }
  if (!imageData || !imageData.startsWith("data:image")) {
    throw new ApiError(400, "imageData must be a base64 image data URL");
  }

  const signature = await prisma.signature.upsert({
    where: { weeklyLogId_role: { weeklyLogId: log.id, role } },
    create: { weeklyLogId: log.id, role, type, imageData },
    update: { type, imageData, signedAt: new Date() },
  });

  res.status(201).json({ success: true, message: "Signature saved.", data: { signature } });
});

module.exports = { getAttendance, upsertAttendance, saveSignature };
