import type { ComponentType, CSSProperties, ReactNode } from "react";
import Color from "color";
import { motion } from "motion/react";
import { BRAND_COLORS } from "../../../core/constants/brand.constants";

// Inline decorations that depend on currentColor or text flow. Static illustrations live in public/assets/images.

type SvgProps = { className?: string };

const TILT = { sm: "-rotate-1", md: "-rotate-3" };

/** Text with a slightly tilted yellow highlighter that "draws" in when scrolled into view. */
export function Highlight({
  children,
  className = "",
  tilt = "sm",
}: {
  children: ReactNode;
  className?: string;
  tilt?: keyof typeof TILT;
}) {
  return (
    <span
      className={`relative inline-block px-[0.3em] ${TILT[tilt]} ${className}`}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 origin-left bg-brand-400 [clip-path:polygon(0.5%_8%,100%_0,99.5%_94%,0_100%)]"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.7, delay: 0.2, ease: [0.65, 0, 0.35, 1] }}
      />
      <span className="relative">{children}</span>
    </span>
  );
}

/**
 * Soft divider at the bottom of a section: an angled gradient from the section's background color to
 * the same color fully transparent, so whatever passes under it (e.g. the hero's printed sheet)
 * dissolves into the next section. Sits on the bottom edge of its `relative` parent; give it a size
 * and horizontal position through `className`/`style`.
 */
export function SectionFade({
  color = BRAND_COLORS.white,
  angle = 45,
  className = "",
  style,
}: {
  color?: string;
  angle?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const solid = Color(color);
  const backgroundImage = `linear-gradient(${angle}deg, ${solid.rgb().string()}, ${solid.alpha(0).rgb().string()})`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-0 ${className}`}
      style={{ ...style, backgroundImage }}
    />
  );
}

/** Line icon (lucide) with a yellow accent dot. */
export function AccentIcon({
  Icon,
  className = "size-16",
}: {
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  className?: string;
}) {
  return <Icon className={className} strokeWidth={1.6} />;
}

/** Social icons (lucide-react v1 ships no brand logos). */
export function InstagramIcon({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsappIcon({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21l1.6-4.7A9 9 0 1 1 8 19.5L3 21z" />
      <path
        d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-.8.8c-1-.4-2-1.4-2.4-2.4l.8-.8-1-2-1.1.4z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function YoutubeIcon({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
      <path d="M10 9.5v5l4.5-2.5z" fill="#2a2a2a" />
    </svg>
  );
}
