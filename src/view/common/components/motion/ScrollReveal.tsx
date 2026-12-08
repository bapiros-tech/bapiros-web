import { useRef, useSyncExternalStore, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";

// Reveal for cards and blocks, picked by input type:
// - Mouse/trackpad: scroll-linked. Opacity, position and scale follow the scroll position itself (and
//   reverse when scrolling back up).
// - Touch: one-shot reveal when the element enters the viewport. Scroll-linked values are computed on
//   the main thread every frame (here, through a spring), which stutters on phones while the page is
//   also painting and running the hero's WebGL; a one-shot opacity/transform animation runs on the
//   compositor instead.

/** Viewport fraction where the element's top starts / finishes appearing (1 = bottom edge). */
const START = 1;
const END = 0.75;
/** Each `index` step delays the range a bit, so items in the same row cascade. */
const STAGGER = 0.06;

const TOUCH_QUERY = "(hover: none), (pointer: coarse)";

const subscribeTouch = (onChange: () => void) => {
  const query = window.matchMedia(TOUCH_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const getTouch = () => window.matchMedia(TOUCH_QUERY).matches;

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: "div" | "li";
  /** Position inside a list/grid, used for the cascade. */
  index?: number;
};

export function ScrollReveal(props: ScrollRevealProps) {
  const touch = useSyncExternalStore(subscribeTouch, getTouch, () => false);
  return touch ? (
    <InViewReveal {...props} />
  ) : (
    <ScrollLinkedReveal {...props} />
  );
}

function ScrollLinkedReveal({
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

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: EASE_OUT,
      delay: Math.min(index, 4) * 0.08,
    },
  }),
};

function InViewReveal({
  children,
  className,
  id,
  as = "div",
  index = 0,
}: ScrollRevealProps) {
  const Component = as === "li" ? motion.li : motion.div;
  // Reduced motion is handled by <MotionConfig reducedMotion="user"> (transform off, fade kept).
  return (
    <Component
      id={id}
      className={className}
      variants={fadeUp}
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
    >
      {children}
    </Component>
  );
}
