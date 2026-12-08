import type { ReactNode } from "react";
import { motion, type Variants } from "motion/react";

// Scroll-triggered reveals. Subtle by design: short travel, ease-out, runs once.
// Reduced motion is handled globally by <MotionConfig reducedMotion="user"> (transforms off, fades kept).

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, amount: 0.2 };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT, delay },
  }),
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  id?: string;
};

export function Reveal({ children, className, delay = 0, id }: RevealProps) {
  return (
    <motion.div
      id={id}
      className={className}
      variants={fadeUp}
      custom={delay}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
    >
      {children}
    </motion.div>
  );
}

/** <ul> whose <RevealItem> children appear one after another. */
export function RevealList({
  children,
  className,
}: Omit<RevealProps, "delay" | "id">) {
  return (
    <motion.ul
      className={className}
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
    >
      {children}
    </motion.ul>
  );
}

export function RevealItem({
  children,
  className,
}: Omit<RevealProps, "delay" | "id">) {
  return (
    <motion.li className={className} variants={fadeUp}>
      {children}
    </motion.li>
  );
}
