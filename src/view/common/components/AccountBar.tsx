import { LogOut } from "lucide-react";
import { Link } from "react-router";
import { useAuthStore } from "../../../core/stores/auth.store";
import { Logo } from "./Logo";

/** Temporary top bar for the signed-in areas (/app, /admin): who is signed in + sign out. */
export function AccountBar() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <header className="border-b border-ink/10 bg-white">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Link to="/" aria-label="Bapiros, página inicial">
          <Logo className="h-9! sm:h-10!" />
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm font-semibold sm:block">{user?.name}</span>
          <button type="button" onClick={signOut} className="btn btn-md btn-outline">
            <LogOut className="size-5" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
