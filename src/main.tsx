import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import { Router } from "./Routes.tsx";
import { useAuthStore } from "./core/stores/auth.store";
import "./index.css";

// Checks the saved token once; guards show a loader until it settles.
void useAuthStore.getState().restoreSession();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <Router />
    </HashRouter>
  </StrictMode>,
);
