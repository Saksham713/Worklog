const express = require("express");
const {
  createLog,
  listLogs,
  getLog,
  updateLog,
  deleteLog,
  submitLog,
} = require("../controllers/weeklyLog.controller");
const {
  getAttendance,
  upsertAttendance,
  saveSignature,
} = require("../controllers/attendance.controller");
const { generateLogPdf } = require("../controllers/pdf.controller");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(requireAuth);

// Core weekly diary CRUD (students only for writes; getLog/listLogs check
// ownership internally so a student can never read another student's log).
router.post("/", requireRole("STUDENT"), createLog);
router.get("/", requireRole("STUDENT"), listLogs);
router.get("/:id", getLog);
router.put("/:id", requireRole("STUDENT"), updateLog);
router.delete("/:id", requireRole("STUDENT"), deleteLog);
router.post("/:id/submit", requireRole("STUDENT"), submitLog);

// Weekly Attendance Log (nested under the same weekly log id)
router.get("/:id/attendance", getAttendance);
router.put("/:id/attendance", requireRole("STUDENT"), upsertAttendance);

// Signatures (supervisor / student / mentor)
router.post("/:id/signature", requireRole("STUDENT"), saveSignature);

// PDF export - matches the original paper layout
router.get("/:id/pdf", generateLogPdf);

module.exports = router;
