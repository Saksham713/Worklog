import client from "./client";

export const listWeeklyLogsRequest = () => client.get("/weekly-logs");
export const getWeeklyLogRequest = (id) => client.get(`/weekly-logs/${id}`);
export const createWeeklyLogRequest = (payload) => client.post("/weekly-logs", payload);
export const updateWeeklyLogRequest = (id, payload) => client.put(`/weekly-logs/${id}`, payload);
export const deleteWeeklyLogRequest = (id) => client.delete(`/weekly-logs/${id}`);
export const submitWeeklyLogRequest = (id) => client.post(`/weekly-logs/${id}/submit`);

export const saveAttendanceRequest = (id, attendance) =>
  client.put(`/weekly-logs/${id}/attendance`, { attendance });

export const saveSignatureRequest = (id, payload) =>
  client.post(`/weekly-logs/${id}/signature`, payload);

// Downloads the generated PDF as a Blob and triggers a browser save.
export const downloadWeeklyLogPdf = async (id, filename) => {
  const res = await client.get(`/weekly-logs/${id}/pdf`, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || `WorkLog_Week${id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
