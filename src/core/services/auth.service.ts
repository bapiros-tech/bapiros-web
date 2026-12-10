import type { LoginInput, RegisterInput } from "../schemas/auth.schema";
import { api } from "./api.service";

export type Role = "admin" | "client";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// bapiros-api: src/auth/auth.controller.ts
export const authService = {
  login: (input: LoginInput) =>
    api.post<AuthResponse>("/auth/login", input).then((res) => res.data),

  register: (input: RegisterInput) =>
    api.post<AuthResponse>("/auth/register", input).then((res) => res.data),

  /** `credential` is the ID token from Google Identity Services. */
  google: (credential: string) =>
    api
      .post<AuthResponse>("/auth/google", { credential })
      .then((res) => res.data),

  me: () => api.get<User>("/auth/me").then((res) => res.data),
};
