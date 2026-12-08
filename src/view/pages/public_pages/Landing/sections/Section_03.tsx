import { ArrowRight } from "lucide-react";
import { TESTIMONIALS } from "../../../../../core/mocks/testimonials.mock";
import { Highlight } from "../../../../common/components/Decorations";
import { BrandMark } from "../../../../common/components/Logo";
import { SectionLink } from "../../../../common/components/SectionLink";
import { Reveal } from "../../../../common/components/motion/Reveal";
import { ScrollReveal } from "../../../../common/components/motion/ScrollReveal";
import { TestimonialCarousel } from "../components/TestimonialCarousel";

// Testimonials carousel + final call to send the PDF.
export function Section03() {
  return (
    <section className="section-white section-spacing">
      <div className="container-page flex flex-col gap-20 lg:gap-32">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-12">
          <Reveal>
            <h2 className="heading-section">
              Quem usa,
              <br />
              <Highlight className="-ml-[0.25em]">recomenda!</Highlight>
            </h2>
            <p className="text-muted mt-4 max-w-72 text-lg leading-snug sm:mt-6 sm:text-xl">
              A confiança de quem conta com a Bapiros.
            </p>
          </Reveal>

          <ScrollReveal className="max-w-196">
            <TestimonialCarousel items={TESTIMONIALS} />
          </ScrollReveal>
        </div>

        <ScrollReveal
          id="enviar"
          className="flex flex-col items-center gap-6 rounded-3xl bg-ink px-6 py-10 text-white sm:gap-8 sm:rounded-4xl sm:px-8 lg:flex-row lg:gap-0 lg:px-16 lg:py-12"
        >
          <BrandMark className="h-16 w-18 shrink-0 sm:h-20 sm:w-23" />
          <div
            className="hidden h-20 w-px bg-white/40 lg:mx-12 lg:block"
            aria-hidden="true"
          />
          <div className="text-center lg:text-left">
            <h2 className="text-3xl leading-tight font-extrabold sm:text-4xl">
              Pronto para <span className="text-brand-400">imprimir?</span>
            </h2>
            <p className="mt-2 text-lg sm:text-xl">
              Envie seu arquivo agora e receba com praticidade.
            </p>
          </div>
          <SectionLink
            section="enviar"
            className="btn btn-lg btn-accent w-full sm:w-auto lg:ml-auto"
          >
            Enviar meu PDF
            <ArrowRight className="size-6" aria-hidden="true" />
          </SectionLink>
        </ScrollReveal>
      </div>
    </section>
  );
}
