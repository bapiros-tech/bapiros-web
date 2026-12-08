import { create } from "zustand";
import { persist } from "zustand/middleware";

// "Print mode" easter egg: switches the landing page between color and black & white.
// The mode is mirrored to <html data-palette>; palette.css remaps the Tailwind brand tokens for "mono".
// index.html reads the same storage key before first paint to avoid a color flash.

export type Palette = "color" | "mono";

export const PALETTE_STORAGE_KEY = "bapiros:palette";

interface PaletteState {
  palette: Palette;
  setPalette: (palette: Palette) => void;
}

export const usePaletteStore = create<PaletteState>()(
  persist(
    (set) => ({
      palette: "color",
      setPalette: (palette) => set({ palette }),
    }),
    { name: PALETTE_STORAGE_KEY },
  ),
);

const applyPalette = (palette: Palette) => {
  document.documentElement.dataset.palette = palette;
};

applyPalette(usePaletteStore.getState().palette);
usePaletteStore.subscribe((state) => applyPalette(state.palette));
