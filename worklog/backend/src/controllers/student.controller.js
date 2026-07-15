const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

// Looks up the Student profile row for the logged-in user, or throws 404.
const getStudentForUser = async (userId) => {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new ApiError(404, "Student profile not found.");
  return student;
};

// GET /api/students/me
// Returns dashboard data: profile + counts of draft/submitted/approved logs.
const getMyProfile = asyncHandler(async (req, res) => {
  const student = await getStudentForUser(req.user.id);

  const logs = await prisma.weeklyLog.findMany({
    where: { studentId: student.id },
    select: { status: true },
  });

  const stats = {
    totalWeeks: student.totalWeeks,
    logsCreated: logs.length,
    drafts: logs.filter((l) => l.status === "DRAFT").length,
    submitted: logs.filter((l) => l.status === "SUBMITTED").length,
    approved: logs.filter((l) => l.status === "APPROVED").length,
  };

  res.json({ success: true, data: { student, stats } });
});

// PUT /api/students/me
// Lets a student edit their own profile / internship details.
const updateMyProfile = asyncHandler(async (req, res) => {
  const student = await getStudentForUser(req.user.id);
  const { name, company, internshipStart, internshipEnd, totalWeeks } = req.body;

  const updated = await prisma.student.update({
    where: { id: student.id },
    data: {
      name: name ?? student.name,
      company: company ?? student.company,
      internshipStart: internshipStart ? new Date(internshipStart) : student.internshipStart,
      internshipEnd: internshipEnd ? new Date(internshipEnd) : student.internshipEnd,
      totalWeeks: totalWeeks !== undefined ? Number(totalWeeks) : student.totalWeeks,
    },
  });

  res.json({ success: true, message: "Profile updated.", data: { student: updated } });
});

module.exports = { getMyProfile, updateMyProfile, getStudentForUser };
