/*
 * How the slides look in FreeShow: one design for every song in a download.
 */

export type Look = {
  font: string;
  /** In pixels on FreeShow's 1920 by 1080 slide. */
  size: number;
  color: string;
  background: string;
  /** The colour the background fades into at the bottom, if it fades. */
  fade: string | null;
};

/** What FreeShow shows when nothing is chosen. */
export const PLAIN: Look = {
  font: "CMGSans",
  size: 100,
  color: "#ffffff",
  background: "#000000",
  fade: null,
};

export const SIZES = { least: 50, most: 200, step: 5 };

// "FreeShow" and "computer" fonts are in FreeShow's own list. It fetches "google" ones by name.
export const FONTS: { name: string; from: "freeshow" | "computer" | "google" }[] = [
  { name: "CMGSans", from: "freeshow" },
  { name: "Arial", from: "computer" },
  { name: "Verdana", from: "computer" },
  { name: "Tahoma", from: "computer" },
  { name: "Trebuchet MS", from: "computer" },
  { name: "Georgia", from: "computer" },
  { name: "Times New Roman", from: "computer" },
  { name: "Montserrat", from: "google" },
  { name: "Poppins", from: "google" },
  { name: "Lora", from: "google" },
  { name: "Merriweather", from: "google" },
];

export const isGoogleFont = (name: string) =>
  FONTS.some((font) => font.name === name && font.from === "google");

export const isPlain = (look: Look) =>
  (Object.keys(PLAIN) as (keyof Look)[]).every((key) => look[key] === PLAIN[key]);

const isColor = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

/** Reads a saved design. Anything missing or damaged falls back to FreeShow's own. */
export function parseLook(saved: string | null): Look {
  let look: Partial<Look> | null = null;
  try {
    look = JSON.parse(saved ?? "null");
  } catch {
    // Fall back below.
  }
  const { font, size, color, background, fade } = look ?? {};
  return {
    font: FONTS.some(({ name }) => name === font) ? font! : PLAIN.font,
    size:
      Number.isFinite(size) && size! >= SIZES.least && size! <= SIZES.most ? size! : PLAIN.size,
    color: isColor(color) ? color : PLAIN.color,
    background: isColor(background) ? background : PLAIN.background,
    fade: isColor(fade) ? fade : null,
  };
}

/** The slide's background, as CSS and as FreeShow stores it. */
export const backgroundOf = ({ background, fade }: Look) =>
  fade ? `linear-gradient(180deg, ${background} 0%, ${fade} 100%)` : background;

/** Brightness from 0 to 1, as WCAG measures it. */
function brightness(color: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(color.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: string, other: string): number {
  const [dark, light] = [brightness(one), brightness(other)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

/** Large letters need a contrast of 3 to be readable (WCAG). */
export const isHardToRead = ({ color, background, fade }: Look) =>
  contrast(color, background) < 3 || (fade !== null && contrast(color, fade) < 3);

/** FreeShow's black shadow helps light letters, and smudges dark ones. */
export const shadowOf = ({ color }: Look) =>
  brightness(color) > 0.2 ? "2px 2px 10px #000000" : "0px 0px 0px #000000";
