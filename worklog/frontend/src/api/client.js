import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const client = axios.create({ baseURL: API_URL });

// Attach the JWT (if we have one) to every outgoing request.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("worklog_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server says our session is invalid/expired, clear it and bounce
// to login. Every other error is left for the calling code to handle.
client.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("worklog_token");
      localStorage.removeItem("worklog_user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default client;
