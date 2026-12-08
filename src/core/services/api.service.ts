import axios from "axios";
// import { authService } from "./auth.service";

// TODO: move to an env var (VITE_API_URL) when the client area is resumed.
const apiUrl = "https://wsreservas.diroma.com.br/api";

export const api = axios.create({
  baseURL: apiUrl,
  timeout: 30000,
});

// Auth paused while the focus is the landing page. When resuming, getAuthToken must return the
// token synchronously (string | null): an async function returns a Promise, which is always truthy.
// api.interceptors.request.use((config) => {
//   const token = authService.getAuthToken();
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });
