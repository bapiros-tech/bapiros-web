import { Printer } from "lucide-react";
import { motion } from "motion/react";
import {
  usePaletteStore,
  type Palette,
} from "../../../core/stores/palette.store";

const OPTIONS: { value: Palette; label: string }[] = [
  { value: "color", label: "Colorido" },
  { value: "mono", label: "P&B" },
];

/** Fixed pill that switches the page between color and black & white "printing". */
export function PaletteToggle() {
  const palette = usePaletteStore((state) => state.palette);
  const setPalette = usePaletteStore((state) => state.setPalette);

  return (
    <div
      role="group"
      aria-label="Modo de impressão da página"
      className="fixed right-4 bottom-4 z-30 flex items-center gap-1 rounded-full bg-white p-1 text-xs font-bold shadow-box-lg sm:right-6 sm:bottom-6 sm:text-sm"
    >
      <Printer className="mx-2 size-4 sm:size-5" aria-hidden="true" />
      {OPTIONS.map((option) => {
        const active = palette === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => setPalette(option.value)}
            className="relative rounded-full px-3 py-2 sm:px-4"
          >
            {active && (
              <motion.span
                layoutId="palette-indicator"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span
              className={`relative flex items-center gap-2 transition-colors ${active ? "text-white" : "text-ink"}`}
            >
              {option.value === "color" ? (
                // Fixed brand hex on purpose: these dots stay colored in mono mode as a hint.
                <span className="flex -space-x-1" aria-hidden="true">
                  <span className="size-2 rounded-full bg-[#eb9317]" />
                  <span className="size-2 rounded-full bg-[#f3a019]" />
                  <span className="size-2 rounded-full bg-[#fbb119]" />
                </span>
              ) : (
                <span
                  className="size-2 rounded-full bg-current"
                  aria-hidden="true"
                />
              )}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
