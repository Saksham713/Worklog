const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

const PAGE_WIDTH = 612; // US Letter, points (8.5in x 11in)
const PAGE_HEIGHT = 792;
const MARGIN = 40;
const NAVY = rgb(0.05, 0.12, 0.27);
const GOLD = rgb(0.7, 0.55, 0.15);
const GRAY = rgb(0.35, 0.35, 0.35);
const LIGHT_LINE = rgb(0.75, 0.75, 0.78);

// Breaks `text` into an array of lines that each fit within `maxWidth`,
// using the given font/size. Pure word-wrap, no hyphenation.
function wrapText(text, font, fontSize, maxWidth) {
  const words = String(text || "").replace(/\r/g, "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

// Draws wrapped text starting at (x, topY) going downward, returns the y
// coordinate just below the last line drawn.
function drawWrappedText(page, text, { x, y, maxWidth, font, size, color, lineHeight }) {
  const lines = wrapText(text, font, size, maxWidth);
  let cursorY = y;
  lines.forEach((line) => {
    page.drawText(line, { x, y: cursorY, size, font, color: color || GRAY });
    cursorY -= lineHeight || size * 1.4;
  });
  return cursorY;
}

function formatDate(d) {
  if (!d) return "____/____/____";
  const date = new Date(d);
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yy = date.getFullYear();
  return `${dd}/${mm}/${yy}`;
}

// Draws the shared college masthead used at the top of every page.
function drawHeader(page, font, boldFont) {
  page.drawText("SARVAJANIK UNIVERSITY", {
    x: MARGIN, y: PAGE_HEIGHT - 50, size: 9, font: boldFont, color: NAVY,
  });
  page.drawText("B.R.C.M. College of Business Administration", {
    x: MARGIN, y: PAGE_HEIGHT - 63, size: 11, font: boldFont, color: NAVY,
  });
  page.drawText("Constituent College of Sarvajanik University", {
    x: MARGIN, y: PAGE_HEIGHT - 75, size: 8, font, color: GRAY,
  });
  page.drawLine({
    start: { x: MARGIN, y: PAGE_HEIGHT - 84 },
    end: { x: PAGE_WIDTH - MARGIN, y: PAGE_HEIGHT - 84 },
    thickness: 2,
    color: GOLD,
  });
}

// Draws a two-column x two-row grid box with a labeled cell, used for the
// Tasks/Activities/Learnings/Remarks quadrant on the diary page.
function drawQuadrant(page, font, boldFont, { x, y, width, height, label, text }) {
  page.drawRectangle({
    x, y: y - height, width, height, borderColor: LIGHT_LINE, borderWidth: 1,
  });
  page.drawText(label, { x: x + 8, y: y - 16, size: 10, font: boldFont, color: NAVY });
  drawWrappedText(page, text || "-", {
    x: x + 8, y: y - 32, maxWidth: width - 16, font, size: 9.5, color: GRAY, lineHeight: 13,
  });
}

/**
 * Builds a two-page PDF for a single weekly log:
 *   Page 1 - Student Diary (Log) Weekly Recording
 *   Page 2 - Weekly Attendance Log
 * Mirrors the original paper form's headings, spacing, and sections.
 */
async function buildWeeklyLogPdf({ student, log }) {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const findSignature = (role) => log.signatures.find((s) => s.role === role);
  const embedSignature = async (sig) => {
    if (!sig) return null;
    const base64 = sig.imageData.split(",")[1];
    const bytes = Buffer.from(base64, "base64");
    try {
      return await pdfDoc.embedPng(bytes);
    } catch {
      return await pdfDoc.embedJpg(bytes);
    }
  };

  // ---------------------------------------------------------------------
  // PAGE 1 - Student Diary (Log) Weekly Recording
  // ---------------------------------------------------------------------
  const page1 = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  drawHeader(page1, font, boldFont);

  page1.drawText("Student Diary (Log) Weekly Recording", {
    x: MARGIN, y: PAGE_HEIGHT - 110, size: 15, font: boldFont, color: NAVY,
  });

  const metaY = PAGE_HEIGHT - 132;
  page1.drawText(`Week No: ${log.weekNumber}`, { x: MARGIN, y: metaY, size: 10, font: boldFont, color: GRAY });
  page1.drawText(
    `Dates: From ${formatDate(log.dateFrom)} to ${formatDate(log.dateTo)}`,
    { x: MARGIN + 150, y: metaY, size: 10, font, color: GRAY }
  );
  page1.drawText(`Student Name: ${student.name}`, { x: MARGIN, y: metaY - 18, size: 10, font: boldFont, color: GRAY });

  const gridTop = metaY - 40;
  const colWidth = (PAGE_WIDTH - MARGIN * 2) / 2;
  const rowHeight = 190;

  drawQuadrant(page1, font, boldFont, {
    x: MARGIN, y: gridTop, width: colWidth, height: rowHeight,
    label: "Tasks Assigned", text: log.tasksAssigned,
  });
  drawQuadrant(page1, font, boldFont, {
    x: MARGIN + colWidth, y: gridTop, width: colWidth, height: rowHeight,
    label: "Activities Performed", text: log.activitiesPerformed,
  });
  drawQuadrant(page1, font, boldFont, {
    x: MARGIN, y: gridTop - rowHeight, width: colWidth, height: rowHeight,
    label: "Key Learnings / Skills Acquired (if any)", text: log.keyLearnings,
  });
  drawQuadrant(page1, font, boldFont, {
    x: MARGIN + colWidth, y: gridTop - rowHeight, width: colWidth, height: rowHeight,
    label: "Additional Remarks", text: log.additionalRemarks,
  });

  const sigY = gridTop - rowHeight * 2 - 30;
  page1.drawText("Signature of Supervisor / Reporting Manager (Industry):", {
    x: MARGIN, y: sigY, size: 10, font: boldFont, color: GRAY,
  });
  const supervisorSig = await embedSignature(findSignature("SUPERVISOR"));
  if (supervisorSig) {
    const dims = supervisorSig.scale(0.35);
    page1.drawImage(supervisorSig, {
      x: MARGIN, y: sigY - dims.height - 6, width: dims.width, height: dims.height,
    });
  } else {
    page1.drawLine({
      start: { x: MARGIN, y: sigY - 30 }, end: { x: MARGIN + 220, y: sigY - 30 },
      thickness: 1, color: LIGHT_LINE,
    });
  }

  // ---------------------------------------------------------------------
  // PAGE 2 - Weekly Attendance Log
  // ---------------------------------------------------------------------
  const page2 = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  drawHeader(page2, font, boldFont);

  page2.drawText("Weekly Attendance Log", {
    x: MARGIN, y: PAGE_HEIGHT - 110, size: 15, font: boldFont, color: NAVY,
  });
  page2.drawText(
    "(To be printed by the student. One page per week. Must be signed by the Industry Mentor at the end of the week.)",
    { x: MARGIN, y: PAGE_HEIGHT - 126, size: 8, font, color: GRAY }
  );
  page2.drawText(`Week No: ${log.weekNumber}`, { x: MARGIN, y: PAGE_HEIGHT - 144, size: 10, font: boldFont, color: GRAY });
  page2.drawText(`Student Name: ${student.name}`, { x: MARGIN + 150, y: PAGE_HEIGHT - 144, size: 10, font: boldFont, color: GRAY });

  // Table geometry
  const tableTop = PAGE_HEIGHT - 165;
  const tableWidth = PAGE_WIDTH - MARGIN * 2;
  const cols = [
    { key: "day", label: "Date and Day", width: 95 },
    { key: "inTime", label: "In-Time", width: 55 },
    { key: "outTime", label: "Out-Time", width: 55 },
    { key: "totalHours", label: "Total Hours", width: 60 },
    { key: "taskDescription", label: "Brief Description of Tasks Executed", width: tableWidth - 95 - 55 - 55 - 60 },
  ];
  const headerRowHeight = 24;
  const bodyRowHeight = 46;
  const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

  let colX = MARGIN;
  cols.forEach((c) => {
    page2.drawRectangle({
      x: colX, y: tableTop - headerRowHeight, width: c.width, height: headerRowHeight,
      borderColor: LIGHT_LINE, borderWidth: 1, color: rgb(0.95, 0.96, 0.98),
    });
    page2.drawText(c.label, { x: colX + 5, y: tableTop - 16, size: 8.5, font: boldFont, color: NAVY });
    colX += c.width;
  });

  let rowTop = tableTop - headerRowHeight;
  days.forEach((day) => {
    const row = log.attendance.find((a) => a.day === day) || {};
    let cx = MARGIN;
    cols.forEach((c) => {
      page2.drawRectangle({
        x: cx, y: rowTop - bodyRowHeight, width: c.width, height: bodyRowHeight,
        borderColor: LIGHT_LINE, borderWidth: 1,
      });
      let value = "";
      if (c.key === "day") {
        value = `${day.charAt(0)}${day.slice(1).toLowerCase()}${row.date ? "\n" + formatDate(row.date) : ""}`;
        page2.drawText(day.charAt(0) + day.slice(1).toLowerCase(), {
          x: cx + 5, y: rowTop - 16, size: 9, font: boldFont, color: GRAY,
        });
        if (row.date) {
          page2.drawText(formatDate(row.date), { x: cx + 5, y: rowTop - 30, size: 8, font, color: GRAY });
        }
      } else if (c.key === "taskDescription") {
        drawWrappedText(page2, row.taskDescription || "-", {
          x: cx + 5, y: rowTop - 16, maxWidth: c.width - 10, font, size: 8, color: GRAY, lineHeight: 10,
        });
      } else {
        const text = c.key === "totalHours" ? (row.totalHours ? `${row.totalHours} hrs` : "-") : (row[c.key] || "-");
        page2.drawText(String(text), { x: cx + 5, y: rowTop - 16, size: 9, font, color: GRAY });
      }
      cx += c.width;
    });
    rowTop -= bodyRowHeight;
  });

  const totalHours = log.attendance.reduce((sum, a) => sum + (Number(a.totalHours) || 0), 0);
  const footerY = rowTop - 30;
  page2.drawText(`Total Hours Worked This Week: ${Math.round(totalHours * 100) / 100}`, {
    x: MARGIN, y: footerY, size: 10, font: boldFont, color: GRAY,
  });

  const studentSig = await embedSignature(findSignature("STUDENT"));
  page2.drawText("Student's Signature:", { x: MARGIN, y: footerY - 40, size: 10, font: boldFont, color: GRAY });
  if (studentSig) {
    const dims = studentSig.scale(0.3);
    page2.drawImage(studentSig, { x: MARGIN + 110, y: footerY - 40 - dims.height + 10, width: dims.width, height: dims.height });
  }

  const mentorSig = await embedSignature(findSignature("MENTOR"));
  page2.drawText("Industry Mentor Signature & Date:", { x: MARGIN, y: footerY - 90, size: 10, font: boldFont, color: GRAY });
  if (mentorSig) {
    const dims = mentorSig.scale(0.3);
    page2.drawImage(mentorSig, { x: MARGIN + 190, y: footerY - 90 - dims.height + 10, width: dims.width, height: dims.height });
  }

  // Approval stamp, if faculty has approved this log.
  if (log.status === "APPROVED") {
    page2.drawText("APPROVED", {
      x: PAGE_WIDTH - MARGIN - 90, y: PAGE_HEIGHT - 110, size: 12, font: boldFont, color: rgb(0.1, 0.5, 0.2),
    });
  }

  return pdfDoc.save();
}

module.exports = { buildWeeklyLogPdf, wrapText };
