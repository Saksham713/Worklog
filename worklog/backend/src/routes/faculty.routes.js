const express = require("express");
const {
  listStudents,
  listStudentLogs,
  getStudentLog,
  approveLog,
} = require("../controllers/faculty.controller");
const { generateLogPdf } = require("../controllers/pdf.controller");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(requireAuth, requireRole("FACULTY"));

router.get("/students", listStudents);
router.get("/students/:studentId/logs", listStudentLogs);
router.get("/logs/:id", getStudentLog);
router.get("/logs/:id/pdf", generateLogPdf);
router.put("/logs/:id/approve", approveLog);

module.exports = router;
