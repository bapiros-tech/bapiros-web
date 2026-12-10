import { Navigate, Outlet, useLocation, type Location } from "react-router";
import { homePathFor, useAuthStore } from "../../stores/auth.store";
import { GuardFallback } from "./GuardFallback";

/**
 * Sign-in / sign-up pages: whoever is signed in leaves. This is also the post-login redirect: the
 * page that the CommonGuard/AdminGuard sent to /login (`state.from`), else the role's home.
 */
export function PublicGuard() {
  const { status, user } = useAuthStore();
  const location = useLocation();

  if (status === "loading") return <GuardFallback />;

  if (user) {
    const from = (location.state as { from?: Location } | null)?.from;
    return <Navigate to={from ?? homePathFor(user.role)} replace />;
  }
  return <Outlet />;
}
