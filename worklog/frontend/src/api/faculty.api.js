import client from "./client";

export const listStudentsRequest = () => client.get("/faculty/students");
export const listStudentLogsRequest = (studentId) => client.get(`/faculty/students/${studentId}/logs`);
export const getStudentLogRequest = (logId) => client.get(`/faculty/logs/${logId}`);
export const approveLogRequest = (logId) => client.put(`/faculty/logs/${logId}/approve`);

export const downloadFacultyLogPdf = async (logId, filename) => {
  const res = await client.get(`/faculty/logs/${logId}/pdf`, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || `WorkLog_${logId}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
