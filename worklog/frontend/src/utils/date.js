// Formats an ISO date string / Date into "DD/MM/YYYY" to match the paper form.
export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
};

// Formats a Date/ISO string into the "YYYY-MM-DD" shape <input type="date"> needs.
export const toInputDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

// Given an internship start date and a week number (1-indexed), returns the
// default Monday-Saturday date range for that week's attendance table.
export const weekDateRange = (internshipStart, weekNumber) => {
  if (!internshipStart) return { from: "", to: "" };
  const start = new Date(internshipStart);
  const from = new Date(start);
  from.setDate(start.getDate() + (weekNumber - 1) * 7);
  const to = new Date(from);
  to.setDate(from.getDate() + 5); // Monday -> Saturday
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
};
