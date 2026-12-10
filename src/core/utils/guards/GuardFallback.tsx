import { LoaderCircle } from "lucide-react";

/** Shown by the guards while the saved session is being checked. */
export function GuardFallback() {
  return (
    <div role="status" className="grid min-h-screen place-items-center">
      <LoaderCircle className="size-8 animate-spin text-ink/60" aria-hidden="true" />
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
