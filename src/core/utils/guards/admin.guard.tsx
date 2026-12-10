import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "../../stores/auth.store";
import { GuardFallback } from "./GuardFallback";

/** Admins only: guests go to /login, signed-in clients to /forbidden. */
export function AdminGuard() {
  const { status, user } = useAuthStore();
  const location = useLocation();

  if (status === "loading") return <GuardFallback />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role !== "admin") return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}
