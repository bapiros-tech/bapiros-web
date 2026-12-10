import axios, { isAxiosError } from "axios";

export const TOKEN_STORAGE_KEY = "bapiros:token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 30000,
});

// Read straight from storage (synchronous) so this module doesn't depend on the auth store.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Message to show the user for a failed request (NestJS errors: `message` is a string or a list). */
export const getErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return String(message[0]);
    if (typeof message === "string") return message;
    if (!error.response) return "Não foi possível conectar. Tente novamente.";
  }
  return "Algo deu errado. Tente novamente.";
};
