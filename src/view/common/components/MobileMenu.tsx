import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { NAV_LINKS } from "../../../core/constants/navigation.constants";
import { Logo } from "./Logo";
import { SectionLink } from "./SectionLink";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

/**
 * Full-screen navigation below `lg`. Rendered in a portal; while open the app root is made
 * `inert` (keeps focus inside the dialog) and page scroll is locked.
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const root = document.getElementById("root");
    const previousFocus = document.activeElement as HTMLElement | null;
    root?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    // Close if the viewport grows to the desktop layout while open.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = (event: MediaQueryListEvent) =>
      event.matches && onClose();

    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
      root?.removeAttribute("inert");
      document.body.style.overflow = "";
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="section-paper fixed inset-0 z-40 flex flex-col overflow-y-auto lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="container-page flex h-20 shrink-0 items-center justify-between">
            <Logo />
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar menu"
              className="btn-icon"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Principal"
            className="container-page flex flex-1 flex-col pt-8 pb-12"
          >
            <motion.ul variants={list} initial="hidden" animate="visible">
              {NAV_LINKS.map((link) => (
                <motion.li
                  key={link.label}
                  variants={item}
                  className="border-b border-ink/10"
                >
                  <SectionLink
                    section={link.section}
                    onClick={onClose}
                    className="flex items-center justify-between py-5 text-3xl font-extrabold"
                  >
                    {link.label}
                    <ArrowRight
                      className="size-6 text-brand-600"
                      aria-hidden="true"
                    />
                  </SectionLink>
                </motion.li>
              ))}
            </motion.ul>

            <motion.div
              className="mt-auto flex flex-col gap-3 pt-12"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.35 }}
            >
              <SectionLink
                section="enviar"
                onClick={onClose}
                className="btn btn-lg btn-primary w-full"
              >
                Enviar meu PDF
                <ArrowRight className="size-5" aria-hidden="true" />
              </SectionLink>
              <SectionLink
                section="contato"
                onClick={onClose}
                className="btn btn-lg btn-outline w-full"
              >
                Fale conosco
              </SectionLink>
            </motion.div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
