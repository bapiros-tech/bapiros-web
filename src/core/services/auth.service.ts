// Auth paused while the focus is the landing page (see the interceptor note in api.service.ts).

// import { api } from "./api.service";

// export const authService = {
//   async restoreSession() {
//     const token = localStorage.getItem("token");
//     if (!token) return null;
//     return await api.get("/me");
//   },
//
//   getAuthToken(): string | null {
//     return localStorage.getItem("token");
//   },
// };

export {};
