import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "../../stores/auth.store";
import { GuardFallback } from "./GuardFallback";

/** Any signed-in user. Others go to /login, which sends them back here afterwards. */
export function CommonGuard() {
  const { status, user } = useAuthStore();
  const location = useLocation();

  if (status === "loading") return <GuardFallback />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
