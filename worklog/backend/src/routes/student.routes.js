const express = require("express");
const { getMyProfile, updateMyProfile } = require("../controllers/student.controller");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

router.use(requireAuth, requireRole("STUDENT"));
router.get("/me", getMyProfile);
router.put("/me", updateMyProfile);

module.exports = router;
