import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

// Scroll-linked reveal: opacity, position and scale follow the scroll position itself
// (and reverse when scrolling back up), instead of firing once like <Reveal>.

/** Viewport fraction where the element's top starts / finishes appearing (1 = bottom edge). */
const START = 1;
const END = 0.75;
/** Each `index` step delays the range a bit, so items in the same row cascade. */
const STAGGER = 0.06;

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: "div" | "li";
  /** Position inside a list/grid, used for the cascade. */
  index?: number;
};

export function ScrollReveal({
  children,
  className,
  id,
  as = "div",
  index = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const shift = Math.min(index, 4) * STAGGER;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`start ${START - shift}`, `start ${END - shift}`],
  });
  // Light smoothing so wheel steps don't feel jumpy.
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const opacity = useTransform(progress, [0, 1], [0, 1]);
  const y = useTransform(progress, [0, 1], [48, 0]);
  const scale = useTransform(progress, [0, 1], [0.96, 1]);

  const Component = as === "li" ? motion.li : motion.div;
  const style = reducedMotion ? undefined : { opacity, y, scale };

  return (
    <Component ref={ref as never} id={id} className={className} style={style}>
      {children}
    </Component>
  );
}
