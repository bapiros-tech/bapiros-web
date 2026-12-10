import { useCallback, useState } from "react";
import { ArrowRight, CircleUserRound, Menu } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";
import { NAV_LINKS } from "../../../core/constants/navigation.constants";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { SectionLink } from "./SectionLink";

// Below `lg` the nav moves into <MobileMenu>; "Fale conosco" stays visible from `sm` up.
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <motion.header
      className="absolute inset-x-0 top-0 z-20 shadow-box"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="container-page relative flex h-20 items-center justify-between gap-4 lg:h-28">
        <Link to="/" aria-label="Bapiros, página inicial">
          <Logo />
        </Link>

        <nav
          aria-label="Principal"
          className="absolute left-1/2 hidden -translate-x-1/2 lg:block"
        >
          <ul className="flex items-center gap-8 xl:gap-12">
            {NAV_LINKS.map((link, index) => (
              <li key={link.label}>
                <SectionLink
                  section={link.section}
                  className={`block border-b-2 pb-1 ${index === 0 ? "border-brand-500 font-extrabold" : "border-transparent font-semibold hover:border-brand-500/60"}`}
                >
                  {link.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {/* /login redirects signed-in users to their area (PublicGuard). */}
          <Link
            to="/login"
            className="flex items-center gap-2 px-2 font-bold hover:text-ink/70"
          >
            <CircleUserRound className="size-6" aria-hidden="true" />
            <span className="hidden xl:inline">Entrar</span>
            <span className="sr-only xl:hidden">Entrar</span>
          </Link>
          <div className="hidden sm:block">
            <SectionLink section="contato" className="btn btn-md btn-primary">
              Fale conosco
              <ArrowRight className="size-5" aria-hidden="true" />
            </SectionLink>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="btn-icon lg:hidden"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </motion.header>
  );
}
