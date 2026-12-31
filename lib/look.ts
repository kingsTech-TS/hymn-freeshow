/*
 * How the slides look in FreeShow: one design for every song in a download.
 */

export type Look = {
  font: string;
  /** In pixels on FreeShow's 1920 by 1080 slide, like every other size here. */
  size: number;
  bold: boolean;
  color: string;
  /** From 10 to 100 (solid). */
  opacity: number;
  align: "left" | "center" | "right";
  vertical: "flex-start" | "center" | "flex-end";
  lineHeight: number;
  letterSpacing: number;
  list: "none" | "disc" | "circle" | "square" | "decimal" | "upper-alpha" | "upper-roman";
  /** 0 for no outline. */
  outline: number;
  outlineColor: string;
  shadow: boolean;
  shadowBlur: number;
  shadowDistance: number;
  shadowColor: string;
  background: string;
  /** The colour the background fades into at the bottom, if it fades. */
  fade: string | null;
  /** How much a background picture or video is darkened, in percent. */
  dim: number;
};

/** What FreeShow shows when nothing is chosen. */
export const PLAIN: Look = {
  font: "CMGSans",
  size: 100,
  bold: false,
  color: "#ffffff",
  opacity: 100,
  align: "center",
  vertical: "center",
  lineHeight: 1.1,
  letterSpacing: 0,
  list: "none",
  outline: 0,
  outlineColor: "#000000",
  shadow: true,
  shadowBlur: 10,
  shadowDistance: 2,
  shadowColor: "#000000",
  background: "#000000",
  fade: null,
  dim: 0,
};

/** Least, most and step of each number. */
export const RANGES = {
  size: [50, 200, 5],
  opacity: [10, 100, 5],
  lineHeight: [0.8, 2, 0.1],
  letterSpacing: [-10, 40, 1],
  outline: [0, 20, 1],
  shadowBlur: [0, 50, 1],
  shadowDistance: [0, 20, 1],
  dim: [0, 80, 5],
} as const;

export const CHOICES = {
  align: { left: "Left", center: "Centre", right: "Right" },
  vertical: { "flex-start": "Top", center: "Middle", "flex-end": "Bottom" },
  list: {
    none: "No list",
    disc: "Dots",
    circle: "Circles",
    square: "Squares",
    decimal: "Numbers",
    "upper-alpha": "Letters",
    "upper-roman": "Roman numerals",
  },
} as const;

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

function isValid(key: keyof Look, value: unknown): boolean {
  if (key in RANGES) {
    const [least, most] = RANGES[key as keyof typeof RANGES];
    return typeof value === "number" && value >= least && value <= most;
  }
  if (key in CHOICES) return Object.hasOwn(CHOICES[key as keyof typeof CHOICES], String(value));
  if (key === "font") return FONTS.some(({ name }) => name === value);
  if (key === "fade") return value === null || isColor(value);
  if (typeof PLAIN[key] === "boolean") return typeof value === "boolean";
  return isColor(value);
}

/** Reads a saved design. Anything missing or damaged falls back to FreeShow's own. */
export function parseLook(saved: string | null): Look {
  let look: unknown;
  try {
    look = JSON.parse(saved ?? "null");
  } catch {
    // Fall back below.
  }
  const kept = Object.entries(look ?? {}).filter(
    ([key, value]) => Object.hasOwn(PLAIN, key) && isValid(key as keyof Look, value),
  );
  return { ...PLAIN, ...Object.fromEntries(kept) };
}

/** The slide's background, as CSS and as FreeShow stores it. */
export const backgroundOf = ({ background, fade }: Look) =>
  fade ? `linear-gradient(180deg, ${background} 0%, ${fade} 100%)` : background;

const parts = (color: string) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

export const textColor = ({ color, opacity }: Look) =>
  opacity === 100 ? color : `rgb(${parts(color).join(" ")} / ${opacity / 100})`;

export const shadowOf = (look: Look) =>
  look.shadow
    ? `${look.shadowDistance}px ${look.shadowDistance}px ${look.shadowBlur}px ${look.shadowColor}`
    : "0px 0px 0px rgb(0 0 0 / 0)";

/** Brightness from 0 to 1, as WCAG measures it. */
function brightness(rgb: number[]): number {
  const [r, g, b] = rgb.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Large letters need a contrast of 3 to be readable (WCAG). */
export const isHardToRead = ({ color, opacity, background, fade }: Look) =>
  [background, fade ?? background].some((behind) => {
    const back = parts(behind);
    const seen = parts(color).map((c, i) => (c * opacity + back[i] * (100 - opacity)) / 100);
    const [dark, light] = [brightness(seen), brightness(back)].sort((a, b) => a - b);
    return (light + 0.05) / (dark + 0.05) < 3;
  });

/** A black shadow around dark letters looks like a smudge. */
export const isSmudged = (look: Look) =>
  look.shadow &&
  look.shadowBlur > 0 &&
  brightness(parts(look.color)) < 0.2 &&
  brightness(parts(look.shadowColor)) < 0.2;
