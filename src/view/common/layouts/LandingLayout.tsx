import { MotionConfig } from "motion/react";
import { Outlet } from "react-router";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { PaletteToggle } from "../components/PaletteToggle";

// Public landing page shell: floating header, footer and the print-mode toggle.
export function LandingLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <PaletteToggle />
      </div>
    </MotionConfig>
  );
}
