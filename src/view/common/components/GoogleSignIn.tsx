import { useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../../../core/services/api.service";
import { authService } from "../../../core/services/auth.service";
import { useAuthStore } from "../../../core/stores/auth.store";
import { AuthDivider } from "./AuthDivider";

// Google Identity Services ("Sign in with Google" button). It returns an ID token (`credential`),
// which bapiros-api verifies and exchanges for our own session token.
// https://developers.google.com/identity/gsi/web/reference/js-reference

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: { credential: string }) => void;
      }) => void;
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

let scriptPromise: Promise<GoogleIdentity> | null = null;

const loadGoogleScript = () => {
  scriptPromise ??= new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () =>
      window.google ? resolve(window.google) : reject(new Error("GIS missing"));
    script.onerror = () => {
      scriptPromise = null; // allow a retry on the next mount
      reject(new Error("GIS failed to load"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
};

type GoogleSignInProps = {
  /** Receives the message to show when sign-in fails (null when it starts again). */
  onError: (message: string | null) => void;
};

/** Google button + "ou com e-mail" divider. Renders nothing when VITE_GOOGLE_CLIENT_ID isn't set. */
export function GoogleSignIn({ onError }: GoogleSignInProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const signIn = useAuthStore((state) => state.signIn);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!CLIENT_ID || !container) return;
    let active = true;

    loadGoogleScript()
      .then((google) => {
        if (!active) return;
        google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: async ({ credential }) => {
            onError(null);
            setPending(true);
            try {
              // On success the PublicGuard redirects, unmounting this component.
              signIn(await authService.google(credential));
            } catch (error) {
              onError(getErrorMessage(error));
              setPending(false);
            }
          },
        });
        google.accounts.id.renderButton(container, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "center",
          locale: "pt-BR",
          width: Math.min(container.offsetWidth, 400),
        });
      })
      .catch(() => {
        if (active) onError("Não foi possível carregar o login com Google.");
      });

    return () => {
      active = false;
    };
  }, [onError, signIn]);

  if (!CLIENT_ID) return null;

  return (
    <>
      <div
        ref={containerRef}
        aria-busy={pending}
        className={`flex min-h-11 justify-center transition-opacity ${pending ? "pointer-events-none opacity-60" : ""}`}
      />
      <AuthDivider />
    </>
  );
}
