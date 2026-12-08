import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Heart,
  NotebookPen,
  Timer,
  Users,
} from "lucide-react";
import {
  AccentIcon,
  Highlight,
} from "../../../../common/components/Decorations";
import { SectionLink } from "../../../../common/components/SectionLink";
import { Reveal } from "../../../../common/components/motion/Reveal";
import { ScrollReveal } from "../../../../common/components/motion/ScrollReveal";

const REASONS = [
  {
    title: "Agilidade",
    text: "Solicite e receba sem complicação.",
    Icon: Timer,
  },
  {
    title: "Qualidade",
    text: "Impressões nítidas e bem acabadas.",
    Icon: Award,
  },
  {
    title: "Foco Acadêmico",
    text: "Feito para estudantes e profissionais.",
    Icon: Users,
  },
  {
    title: "Suporte de Verdade",
    text: "Estamos aqui para te ajudar.",
    Icon: Heart,
  },
];

const SERVICES = [
  {
    title: "Apostilas",
    text: "Impressão de apostilas com alta qualidade.",
    Icon: BookOpen,
  },
  {
    title: "Provas e Trabalhos",
    text: "Imprima suas provas e atividades com facilidade.",
    Icon: ClipboardCheck,
  },
  {
    title: "TCCs",
    text: "Deixe seu trabalho impecável, do jeito que precisa.",
    Icon: GraduationCap,
  },
  {
    title: "Materiais Acadêmicos",
    text: "Diversos materiais para sua jornada.",
    Icon: NotebookPen,
  },
];

// "Por que escolher a Bapiros?" + "Nossos Serviços".
export function Section02() {
  return (
    <section className="section-paper section-spacing">
      <div className="container-page flex flex-col gap-16 md:gap-24">
        <div
          id="sobre"
          className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] lg:gap-12"
        >
          <Reveal>
            <h2 className="heading-section">
              Por que escolher
              <br />
              <Highlight className="-ml-[0.25em]">Bapiros?</Highlight>
            </h2>
            <p className="text-muted mt-4 max-w-md text-lg leading-snug sm:mt-6 sm:text-xl">
              Facilidade, qualidade e um atendimento feito para você. Cuidamos
              da sua impressão do início ao fim.
            </p>
            <SectionLink
              section="servicos"
              className="btn btn-md btn-primary mt-8"
            >
              Saiba mais
              <ArrowRight className="size-5" aria-hidden="true" />
            </SectionLink>
          </Reveal>

          <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {REASONS.map(({ title, text, Icon }, index) => (
              <ScrollReveal
                as="li"
                index={index}
                key={title}
                className="card card-hover flex flex-col items-center px-4 py-6 text-center sm:px-6 sm:py-8"
              >
                <AccentIcon Icon={Icon} className="size-12 sm:size-14" />
                <h3 className="mt-4 text-lg leading-tight font-bold sm:mt-6 sm:text-xl">
                  {title}
                </h3>
                <p className="text-muted mt-2 max-w-44 text-sm leading-snug sm:text-base">
                  {text}
                </p>
              </ScrollReveal>
            ))}
          </ul>
        </div>

        <div id="servicos">
          <Reveal>
            <h2 className="heading-section flex items-center justify-center gap-3 text-center">
              Nossos
              <Highlight tilt="md">Serviços</Highlight>
            </h2>
            <p className="text-muted mt-4 text-center text-lg sm:text-xl">
              Tudo o que você precisa, em um só lugar.
            </p>
          </Reveal>

          <ul className="mt-8 grid grid-cols-2 gap-4 sm:mt-12 sm:gap-6 lg:grid-cols-4">
            {SERVICES.map(({ title, text, Icon }, index) => (
              <ScrollReveal
                as="li"
                index={index}
                key={title}
                className="card card-hover flex flex-col items-center px-4 py-6 text-center sm:px-6 sm:py-8"
              >
                <AccentIcon Icon={Icon} className="size-10 sm:size-12" />
                <h3 className="mt-4 text-lg leading-tight font-bold sm:text-xl">
                  {title}
                </h3>
                <p className="text-muted mt-2 max-w-60 text-sm leading-snug sm:text-base">
                  {text}
                </p>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
