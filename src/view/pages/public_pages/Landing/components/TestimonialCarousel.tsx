import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "motion/react";
import type { Testimonial } from "../../../../../core/mocks/testimonials.mock";

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD = 80;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const slide: Variants = {
  enter: (direction: number) => ({ x: direction * 48, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.45, ease: EASE_OUT } },
  exit: (direction: number) => ({
    x: direction * -48,
    opacity: 0,
    transition: { duration: 0.25 },
  }),
};

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

/**
 * One testimonial at a time: arrows, dots, swipe and autoplay.
 * Autoplay only runs while the carousel is in view, not hovered/focused, not paused by the user,
 * and never with prefers-reduced-motion.
 */
export function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const [[index, direction], setPosition] = useState<[number, number]>([0, 0]);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.5 });
  const reducedMotion = useReducedMotion();

  const autoplay = inView && !hovered && !stopped && !reducedMotion;
  const current = items[index];

  const paginate = useCallback(
    (step: number) =>
      setPosition(([i]) => [(i + step + items.length) % items.length, step]),
    [items.length],
  );

  const goTo = (target: number) =>
    setPosition(([i]) => [target, target > i ? 1 : -1]);

  // `index` restarts the timer after any manual navigation.
  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setInterval(() => paginate(1), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplay, paginate, index]);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Depoimentos de clientes"
      className="min-w-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div
        className="relative min-h-104 sm:min-h-80"
        aria-live={autoplay ? "off" : "polite"}
      >
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.figure
            key={current.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${items.length}`}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -SWIPE_THRESHOLD) paginate(1);
              else if (info.offset.x > SWIPE_THRESHOLD) paginate(-1);
            }}
            className="card flex min-h-104 cursor-grab touch-pan-y flex-col px-6 py-8 select-none active:cursor-grabbing sm:min-h-80 sm:px-12 sm:py-10"
          >
            <span
              className="block text-7xl leading-[0.6] font-extrabold text-brand-400 sm:text-8xl"
              aria-hidden="true"
            >
              “
            </span>
            <blockquote className="text-lg leading-snug sm:text-xl">
              “{current.quote}”
            </blockquote>
            <figcaption className="mt-auto flex items-center gap-4 pt-6">
              <span
                className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-400 font-extrabold sm:size-14 sm:text-lg"
                aria-hidden="true"
              >
                {getInitials(current.name)}
              </span>
              <div>
                <p className="font-bold sm:text-lg">{current.name}</p>
                <p className="text-muted text-sm sm:text-base">
                  {current.role}
                </p>
              </div>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 sm:mt-8">
        <ul className="flex items-center">
          {items.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir para o depoimento ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className="grid h-8 place-items-center px-1"
              >
                {/* `layout`: Motion measures once and animates the size change with transform (scaleX +
                    translate) on the compositor, correcting the radius so dots stay round. Animating
                    `width` instead re-ran layout on every frame. */}
                <motion.span
                  layout
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  style={{ borderRadius: 4 }}
                  className={`block h-2 transition-colors duration-300 ${i === index ? "w-8 bg-ink" : "w-2 bg-ink/30"}`}
                />
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setStopped((value) => !value)}
              aria-label={
                stopped
                  ? "Retomar passagem automática"
                  : "Pausar passagem automática"
              }
              className="btn-icon"
            >
              {stopped ? (
                <Play className="size-5" aria-hidden="true" />
              ) : (
                <Pause className="size-5" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => paginate(-1)}
            aria-label="Depoimento anterior"
            className="btn-icon"
          >
            <ChevronLeft className="size-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => paginate(1)}
            aria-label="Próximo depoimento"
            className="btn-icon"
          >
            <ChevronRight className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
