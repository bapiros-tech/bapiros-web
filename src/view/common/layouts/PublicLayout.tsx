import { MotionConfig } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { Link, Outlet } from "react-router";
import { BrandMark, Logo } from "../components/Logo";
import { Highlight } from "../components/Decorations";

// Sign-in / sign-up shell: brand panel on the left (lg+), form on the right. On mobile only the form,
// under the logo.
export function PublicLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
          <Link to="/" aria-label="Bapiros, página inicial" className="self-start">
            <Logo tone="light" />
          </Link>

          <div className="relative z-10 max-w-md">
            <p className="text-4xl leading-tight font-extrabold xl:text-5xl">
              Sua impressão
              <br />
              <Highlight className="-ml-[0.3em] text-ink">do seu jeito.</Highlight>
            </p>
            <p className="mt-6 text-lg text-white/80 xl:text-xl">
              Envie o PDF, configure e receba na escola, no campus ou em casa.
            </p>
          </div>

          <BrandMark className="pointer-events-none absolute -right-16 -bottom-12 w-96 opacity-90" />
        </aside>

        <main className="section-paper flex flex-col">
          <div className="container-page flex items-center justify-between py-6 lg:justify-end">
            <Link to="/" aria-label="Bapiros, página inicial" className="lg:hidden">
              <Logo />
            </Link>
            <Link
              to="/"
              className="flex items-center gap-2 text-sm font-bold text-ink/70 hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Voltar ao site
            </Link>
          </div>

          <div className="flex flex-1 items-start justify-center px-6 pb-16 sm:items-center">
            <div className="card w-full max-w-md p-6 sm:p-10">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
