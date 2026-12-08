import { asset } from "../../../core/utils/asset.util";

type LogoProps = {
  /** "dark" = dark text (light background); "light" = light text (dark background). */
  tone?: "dark" | "light";
  className?: string;
};

const LOGO_SRC = {
  dark: "assets/images/logo-text.svg",
  light: "assets/images/logo-text-light.svg",
};

/** Banana bunch only (no wordmark). Decorative: callers that need a label provide it. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <img
      src={asset("assets/images/bapiros-mark.svg")}
      alt=""
      className={`print-media object-contain ${className}`}
    />
  );
}

// Full lockup: mark + "Bapiros" + "Impressão | do seu jeito" (716×157). Height drives the size.
export function Logo({ tone = "dark", className = "" }: LogoProps) {
  return (
    <img
      src={asset(LOGO_SRC[tone])}
      alt="Bapiros, impressão do seu jeito"
      width={716}
      height={157}
      className={`print-media h-10 w-auto shrink-0 sm:h-12 lg:h-14 ${className}`}
    />
  );
}
