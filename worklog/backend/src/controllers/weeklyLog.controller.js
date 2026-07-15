const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { validateWeeklyLogPayload, validateAttendancePayload } = require("../utils/validators");
const { calculateDailyHours } = require("../utils/hours");
const { getStudentForUser } = require("./student.controller");

const FULL_INCLUDE = {
  attendance: { orderBy: { id: "asc" } },
  signatures: true,
  student: { select: { id: true, name: true, company: true } },
};

// Builds Prisma `create` input for attendance rows, computing totalHours
// automatically from inTime/outTime (never trusts a client-sent total).
const buildAttendanceCreateData = (rows = []) =>
  rows.map((row) => ({
    day: row.day,
    date: row.date ? new Date(row.date) : null,
    inTime: row.inTime || null,
    outTime: row.outTime || null,
    totalHours: calculateDailyHours(row.inTime, row.outTime),
    taskDescription: row.taskDescription || null,
  }));

// Ensures the weekly log exists and, for students, that it belongs to them.
// Faculty are allowed to read (but not write) any student's log.
const loadLogOrThrow = async (id, req, { forWrite = false } = {}) => {
  const log = await prisma.weeklyLog.findUnique({
    where: { id: Number(id) },
    include: FULL_INCLUDE,
  });
  if (!log) throw new ApiError(404, "Weekly log not found.");

  if (req.user.role === "STUDENT") {
    const student = await getStudentForUser(req.user.id);
    if (log.studentId !== student.id) {
      throw new ApiError(403, "You can only access your own weekly logs.");
    }
  } else if (forWrite) {
    // Faculty can approve (handled in faculty.controller) but not edit content.
    throw new ApiError(403, "Faculty cannot edit a student's weekly log.");
  }
  return log;
};

// POST /api/weekly-logs
// Creates a new weekly log. Accepts an optional `attendance` array of up to
// 6 rows (Mon-Sat) so the diary and attendance page can be saved together.
const createLog = asyncHandler(async (req, res) => {
  const student = await getStudentForUser(req.user.id);
  validateWeeklyLogPayload(req.body);

  const { weekNumber, dateFrom, dateTo, tasksAssigned, activitiesPerformed, keyLearnings,
    additionalRemarks, attendance, status } = req.body;

  if (attendance) validateAttendancePayload(attendance);

  const existing = await prisma.weeklyLog.findUnique({
    where: { studentId_weekNumber: { studentId: student.id, weekNumber: Number(weekNumber) } },
  });
  if (existing) {
    throw new ApiError(409, `A log for Week ${weekNumber} already exists. Edit it instead.`);
  }

  const log = await prisma.weeklyLog.create({
    data: {
      studentId: student.id,
      weekNumber: Number(weekNumber),
      dateFrom: new Date(dateFrom),
      dateTo: new Date(dateTo),
      tasksAssigned,
      activitiesPerformed,
      keyLearnings: keyLearnings || null,
      additionalRemarks: additionalRemarks || null,
      status: status === "SUBMITTED" ? "SUBMITTED" : "DRAFT",
      attendance: attendance ? { create: buildAttendanceCreateData(attendance) } : undefined,
    },
    include: FULL_INCLUDE,
  });

  res.status(201).json({ success: true, message: "Weekly log created.", data: { log } });
});

// GET /api/weekly-logs
// Students: their own logs. Faculty should use /api/faculty/... instead.
const listLogs = asyncHandler(async (req, res) => {
  const student = await getStudentForUser(req.user.id);
  const logs = await prisma.weeklyLog.findMany({
    where: { studentId: student.id },
    include: FULL_INCLUDE,
    orderBy: { weekNumber: "asc" },
  });
  res.json({ success: true, data: { logs } });
});

// GET /api/weekly-logs/:id
const getLog = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req);
  res.json({ success: true, data: { log } });
});

// PUT /api/weekly-logs/:id
// Full update of diary fields + (optionally) replace attendance rows.
// Only allowed while the log is still a DRAFT.
const updateLog = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req, { forWrite: true });
  if (log.status !== "DRAFT") {
    throw new ApiError(400, "Only draft logs can be edited. Submitted logs are locked.");
  }

  validateWeeklyLogPayload({ ...log, ...req.body });
  const { dateFrom, dateTo, tasksAssigned, activitiesPerformed, keyLearnings,
    additionalRemarks, attendance } = req.body;

  if (attendance) validateAttendancePayload(attendance);

  const updated = await prisma.$transaction(async (tx) => {
    if (attendance) {
      // Replace attendance rows wholesale - simplest way to keep totals correct.
      await tx.attendance.deleteMany({ where: { weeklyLogId: log.id } });
    }
    return tx.weeklyLog.update({
      where: { id: log.id },
      data: {
        dateFrom: dateFrom ? new Date(dateFrom) : log.dateFrom,
        dateTo: dateTo ? new Date(dateTo) : log.dateTo,
        tasksAssigned: tasksAssigned ?? log.tasksAssigned,
        activitiesPerformed: activitiesPerformed ?? log.activitiesPerformed,
        keyLearnings: keyLearnings ?? log.keyLearnings,
        additionalRemarks: additionalRemarks ?? log.additionalRemarks,
        attendance: attendance ? { create: buildAttendanceCreateData(attendance) } : undefined,
      },
      include: FULL_INCLUDE,
    });
  });

  res.json({ success: true, message: "Weekly log updated.", data: { log: updated } });
});

// DELETE /api/weekly-logs/:id  (drafts only)
const deleteLog = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req, { forWrite: true });
  if (log.status !== "DRAFT") {
    throw new ApiError(400, "Only draft logs can be deleted.");
  }
  await prisma.weeklyLog.delete({ where: { id: log.id } });
  res.json({ success: true, message: "Weekly log deleted." });
});

// POST /api/weekly-logs/:id/submit
// Locks the log for faculty review. Requires at least the supervisor
// signature (diary) to be present, matching the paper form's requirement.
const submitLog = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req, { forWrite: true });
  if (log.status !== "DRAFT") {
    throw new ApiError(400, "This log has already been submitted.");
  }
  const hasSupervisorSignature = log.signatures.some((s) => s.role === "SUPERVISOR");
  if (!hasSupervisorSignature) {
    throw new ApiError(400, "Supervisor signature is required before submitting.");
  }

  const updated = await prisma.weeklyLog.update({
    where: { id: log.id },
    data: { status: "SUBMITTED" },
    include: FULL_INCLUDE,
  });
  res.json({ success: true, message: "Weekly log submitted for approval.", data: { log: updated } });
});

module.exports = { createLog, listLogs, getLog, updateLog, deleteLog, submitLog, loadLogOrThrow, FULL_INCLUDE };
