const asyncHandler = require("../utils/asyncHandler");
const { buildWeeklyLogPdf } = require("../utils/pdfGenerator");
const { loadLogOrThrow } = require("./weeklyLog.controller");

// GET /api/weekly-logs/:id/pdf  (also mounted at /api/faculty/logs/:id/pdf)
// Generates a print-ready PDF replicating the original paper diary +
// attendance log pages, and streams it back as a download.
const generateLogPdf = asyncHandler(async (req, res) => {
  const log = await loadLogOrThrow(req.params.id, req);
  const pdfBytes = await buildWeeklyLogPdf({ student: log.student, log });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="WorkLog_Week${log.weekNumber}_${log.student.name.replace(/\s+/g, "_")}.pdf"`
  );
  res.send(Buffer.from(pdfBytes));
});

module.exports = { generateLogPdf };
