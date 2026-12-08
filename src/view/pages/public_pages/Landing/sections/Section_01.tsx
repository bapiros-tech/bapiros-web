import { lazy, Suspense, useRef, useState } from "react";
import { ArrowRight, ShieldCheck, Truck, Zap } from "lucide-react";
import { motion } from "motion/react";
import {
  Highlight,
  SectionFade,
} from "../../../../common/components/Decorations";
import { ErrorBoundary } from "../../../../common/components/ErrorBoundary";
import { SectionLink } from "../../../../common/components/SectionLink";
import type { SheetExit } from "../../../../common/components/PrinterScene";
import { asset } from "../../../../../core/utils/asset.util";
import {
  Reveal,
  RevealItem,
  RevealList,
} from "../../../../common/components/motion/Reveal";

// three.js lives in its own chunk, fetched after the main bundle.
const PrinterScene = lazy(() =>
  import("../../../../common/components/PrinterScene").then((module) => ({
    default: module.PrinterScene,
  })),
);

const BENEFITS = [
  { label: "Rápido\ne prático", Icon: Zap },
  { label: "Qualidade\ngarantida", Icon: ShieldCheck },
  { label: "Entrega\nflexível", Icon: Truck },
];

const SCENE_SIZE = "print-media size-full";

// Hero: title, CTAs, benefits and the 3D printer. The Header floats over the top of this section.
// The scene spans the section's right half edge to edge (top to bottom on lg), so the sheet can drop in
// from behind the navbar and leave through the bottom. The printer is aligned with the text block, and
// the <SectionFade> only covers the spot where the printed sheet leaves the scene.
export function Section01() {
  const textRef = useRef<HTMLDivElement>(null);
  const [sheetExit, setSheetExit] = useState<SheetExit | null>(null);

  return (
    <section id="inicio" className="section-white relative overflow-hidden">
      <motion.img
        src={asset("assets/images/hero-shape.svg")}
        alt=""
        className="print-media pointer-events-none absolute top-28 right-0 hidden h-176 w-104 lg:block"
        initial={{ opacity: 0, x: 64 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />

      <div className="container-page relative z-10 grid items-center pt-28 pb-8 sm:pt-32 sm:pb-12 lg:min-h-screen lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pt-28 lg:pb-12">
        <div ref={textRef}>
          <Reveal>
            <h1 className="text-4xl leading-tight font-extrabold sm:text-5xl md:text-6xl xl:text-7xl">
              Sua impressão
              <br />
              <Highlight className="-ml-[0.3em]">do seu jeito.</Highlight>
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="text-muted mt-6 max-w-xl text-lg leading-relaxed sm:mt-8 sm:text-xl md:text-2xl">
              Apostilas, provas, TCCs e materiais acadêmicos. Envie o PDF,
              configure e receba na escola, no campus ou em casa.
            </p>
          </Reveal>

          <Reveal
            delay={0.2}
            className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-4"
          >
            <SectionLink
              section="enviar"
              className="btn btn-lg btn-primary w-full sm:w-auto"
            >
              Enviar meu PDF
              <ArrowRight className="size-6" aria-hidden="true" />
            </SectionLink>
            <SectionLink
              section="servicos"
              className="btn btn-lg btn-outline w-full sm:w-auto"
            >
              Conhecer serviços
            </SectionLink>
          </Reveal>

          <RevealList className="mt-10 grid grid-cols-3 sm:mt-12 sm:flex sm:flex-wrap sm:items-center sm:gap-y-4">
            {BENEFITS.map(({ label, Icon }) => (
              <RevealItem
                key={label}
                className="flex flex-col items-center gap-2 px-2 text-center not-first:border-l not-first:border-ink/20 sm:flex-row sm:gap-4 sm:px-6 sm:text-left sm:first:pl-0"
              >
                <Icon
                  className={`size-7 sm:size-8 ${Icon === Zap ? "fill-brand-400" : ""}`}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span className="text-sm leading-snug font-semibold whitespace-pre-line sm:text-base">
                  {label}
                </span>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>

      {/* Edges fade out (top, left) so the canvas never shows a hard cut inside the page. */}
      <div className="relative h-104 mask-t-from-85% mask-l-from-90% sm:h-128 lg:absolute lg:inset-y-0 lg:right-0 lg:left-1/2 lg:h-auto">
        <ErrorBoundary fallback={<div className={SCENE_SIZE} />}>
          <Suspense fallback={<div className={SCENE_SIZE} />}>
            <PrinterScene
              className={SCENE_SIZE}
              alignTo={textRef}
              onSheetExit={setSheetExit}
            />
          </Suspense>
        </ErrorBoundary>

        {sheetExit && (
          <SectionFade
            className="h-32 mask-x-from-60% sm:h-40 lg:h-48"
            style={{
              left: sheetExit.x - sheetExit.width,
              width: sheetExit.width * 2,
            }}
          />
        )}
      </div>
    </section>
  );
}
