const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { FULL_INCLUDE } = require("./weeklyLog.controller");

// GET /api/faculty/students
// Lists every student with a quick summary of their log progress, so
// faculty can see who's behind at a glance.
const listStudents = asyncHandler(async (req, res) => {
  const students = await prisma.student.findMany({
    include: {
      weeklyLogs: { select: { id: true, weekNumber: true, status: true } },
    },
    orderBy: { name: "asc" },
  });

  const withStats = students.map((s) => ({
    id: s.id,
    name: s.name,
    company: s.company,
    totalWeeks: s.totalWeeks,
    logsSubmitted: s.weeklyLogs.filter((l) => l.status !== "DRAFT").length,
    logsApproved: s.weeklyLogs.filter((l) => l.status === "APPROVED").length,
  }));

  res.json({ success: true, data: { students: withStats } });
});

// GET /api/faculty/students/:studentId/logs
const listStudentLogs = asyncHandler(async (req, res) => {
  const studentId = Number(req.params.studentId);
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) throw new ApiError(404, "Student not found.");

  const logs = await prisma.weeklyLog.findMany({
    where: { studentId },
    include: FULL_INCLUDE,
    orderBy: { weekNumber: "asc" },
  });

  res.json({ success: true, data: { student, logs } });
});

// GET /api/faculty/logs/:id
// Faculty read access to a single log is already permitted inside
// loadLogOrThrow (weeklyLog.controller), so this simply reuses getLog logic
// via a direct query for a lighter dependency footprint.
const getStudentLog = asyncHandler(async (req, res) => {
  const log = await prisma.weeklyLog.findUnique({
    where: { id: Number(req.params.id) },
    include: FULL_INCLUDE,
  });
  if (!log) throw new ApiError(404, "Weekly log not found.");
  res.json({ success: true, data: { log } });
});

// PUT /api/faculty/logs/:id/approve
const approveLog = asyncHandler(async (req, res) => {
  const log = await prisma.weeklyLog.findUnique({ where: { id: Number(req.params.id) } });
  if (!log) throw new ApiError(404, "Weekly log not found.");
  if (log.status !== "SUBMITTED") {
    throw new ApiError(400, "Only submitted logs can be approved.");
  }

  const updated = await prisma.weeklyLog.update({
    where: { id: log.id },
    data: { status: "APPROVED", approvedAt: new Date() },
    include: FULL_INCLUDE,
  });

  res.json({ success: true, message: "Weekly log approved.", data: { log: updated } });
});

module.exports = { listStudents, listStudentLogs, getStudentLog, approveLog };
