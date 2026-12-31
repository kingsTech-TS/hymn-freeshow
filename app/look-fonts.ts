import { Lora, Merriweather, Montserrat, Poppins } from "next/font/google";

// Loaded only when a slide in the page uses them.
const montserrat = Montserrat({ subsets: ["latin"], preload: false });
const poppins = Poppins({ weight: ["400", "700"], subsets: ["latin"], preload: false });
const lora = Lora({ subsets: ["latin"], preload: false });
const merriweather = Merriweather({ weight: ["400", "700"], subsets: ["latin"], preload: false });

const GOOGLE: Record<string, string> = {
  Montserrat: montserrat.style.fontFamily,
  Poppins: poppins.style.fontFamily,
  Lora: lora.style.fontFamily,
  Merriweather: merriweather.style.fontFamily,
};

/** The CSS font that shows one of FreeShow's fonts in this page. */
export const cssFont = (name: string) => GOOGLE[name] ?? `"${name}", "Segoe UI", sans-serif`;
