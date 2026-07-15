const express = require("express");
const authRoutes = require("./auth.routes");
const studentRoutes = require("./student.routes");
const weeklyLogRoutes = require("./weeklyLog.routes");
const facultyRoutes = require("./faculty.routes");

const router = express.Router();

router.get("/health", (req, res) => res.json({ success: true, message: "WorkLog API is running." }));

router.use("/auth", authRoutes);
router.use("/students", studentRoutes);
router.use("/weekly-logs", weeklyLogRoutes);
router.use("/faculty", facultyRoutes);

module.exports = router;
