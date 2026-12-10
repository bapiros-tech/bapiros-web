import { create } from "zustand";
import { TOKEN_STORAGE_KEY } from "../services/api.service";
import {
  authService,
  type AuthResponse,
  type Role,
  type User,
} from "../services/auth.service";

// "loading" until the saved token has been checked against the API (see restoreSession).
type Status = "loading" | "authenticated" | "anonymous";

interface AuthState {
  user: User | null;
  status: Status;
  signIn: (response: AuthResponse) => void;
  signOut: () => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "loading",

  signIn: ({ token, user }) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    set({ user, status: "authenticated" });
  },

  signOut: () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    set({ user: null, status: "anonymous" });
  },

  restoreSession: async () => {
    if (!localStorage.getItem(TOKEN_STORAGE_KEY)) {
      set({ status: "anonymous" });
      return;
    }
    try {
      set({ user: await authService.me(), status: "authenticated" });
    } catch {
      // Expired or revoked token (or API down): start signed out.
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      set({ user: null, status: "anonymous" });
    }
  },
}));

/** Where each role lands after signing in. */
export const homePathFor = (role: Role) => (role === "admin" ? "/admin" : "/app");
