"use client";

import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import useMeasure from "react-use-measure";
import { ACCEPT, type Backdrop, toBackdrop } from "@/lib/backdrop";
import type { Hymn } from "@/lib/hymns";
import {
  backgroundOf,
  CHOICES,
  FONTS,
  isGoogleFont,
  isHardToRead,
  isPlain,
  isSmudged,
  type Look,
  PLAIN,
  RANGES,
  shadowOf,
  textColor,
} from "@/lib/look";
import { toSlides } from "@/lib/song-text";
import { cssFont } from "./look-fonts";

/** A background with the address this page shows it from. */
export type ShownBackdrop = Backdrop & { url: string };

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  look: Look;
  onLook: (look: Look) => void;
  backdrop: ShownBackdrop | null;
  onBackdrop: (backdrop: Backdrop | null) => void;
  /** The song whose first slide is shown. */
  sample: Hymn;
};

const field = "mt-1 h-12 w-full rounded border-2 border-secondary bg-main px-3 text-lg text-foreground";
const plainButton =
  "min-h-11 rounded border-2 border-secondary px-4 font-semibold hover:bg-secondary hover:text-white disabled:opacity-45";

/** Chooses how every slide in the file looks. Changes apply at once. */
export function LookDialog({ ref, look, onLook, backdrop, onBackdrop, sample }: Props) {
  const [problem, setProblem] = useState("");
  const change = (part: Partial<Look>) => onLook({ ...look, ...part });

  const range = (key: keyof typeof RANGES, label: string, unit = "") => {
    const [min, max, step] = RANGES[key];
    return (
      <Field label={`${label}: ${look[key]}${unit}`}>
        <input
          type="range"
          name={key}
          {...{ min, max, step }}
          value={look[key]}
          onChange={(event) => change({ [key]: Number(event.target.value) })}
          className="h-11 w-full accent-accent"
        />
      </Field>
    );
  };
  const choice = (key: keyof typeof CHOICES, label: string) => (
    <Field label={label}>
      <select
        name={key}
        value={look[key]}
        onChange={(event) => change({ [key]: event.target.value })}
        className={field}
      >
        {Object.entries(CHOICES[key]).map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
  const color = (
    key: "color" | "background" | "fade" | "outlineColor" | "shadowColor",
    label: string,
  ) => (
    <Field label={label}>
      <input
        type="color"
        name={key}
        value={look[key] ?? "#000000"}
        onChange={(event) => change({ [key]: event.target.value })}
        className="mt-1 h-12 w-full cursor-pointer rounded border-2 border-secondary bg-main p-1"
      />
    </Field>
  );

  const pick = (file: File | undefined) => {
    if (!file) return;
    const picked = toBackdrop(file);
    if (typeof picked === "string") return setProblem(picked);
    setProblem("");
    onBackdrop(picked);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="look-title"
      onClick={(event) => {
        // Only the darkened page around the panel is the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto max-h-[94dvh] w-[min(68rem,calc(100vw-1.5rem))] overflow-y-auto rounded bg-main p-0 text-foreground backdrop:bg-black/70"
    >
      <div className="p-4 sm:p-6">
        <h2 id="look-title" className="font-display text-2xl font-semibold">
          Slide design
        </h2>
        <p className="mt-1 text-muted">Used for every song you download from this page.</p>

        <div className="mt-2 gap-8 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="sticky top-0 z-10 self-start bg-main py-2 lg:top-4">
            <SlidePreview
              look={look}
              backdrop={backdrop}
              text={toSlides(sample.sections[0].text, sample.own?.most)[0]}
              onBroken={() =>
                setProblem("This browser cannot show that file, so FreeShow may not either.")
              }
            />
          </div>

          <div>
            <Group title="Text">
              <Field label="Font">
                <select
                  name="font"
                  value={look.font}
                  onChange={(event) => change({ font: event.target.value })}
                  className={field}
                >
                  {FONTS.map(({ name, from }) => (
                    <option key={name} value={name}>
                      {from === "freeshow" ? "FreeShow’s own (CMGSans)" : name}
                      {from === "google" ? " (needs internet)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Font weight">
                <select
                  name="bold"
                  value={look.bold ? "bold" : "normal"}
                  onChange={(event) => change({ bold: event.target.value === "bold" })}
                  className={field}
                >
                  <option value="normal">Normal</option>
                  <option value="bold">Bold</option>
                </select>
              </Field>
              {range("size", "Font size")}
              {range("opacity", "Opacity", "%")}
              {range("lineHeight", "Line height")}
              {range("letterSpacing", "Letter spacing")}
              {color("color", "Text colour")}
              {choice("list", "List")}
              {choice("align", "Text alignment")}
              {choice("vertical", "Place on the slide")}
            </Group>

            <Group title="Outline and shadow">
              {range("outline", "Outline width")}
              {look.outline > 0 ? color("outlineColor", "Outline colour") : <span />}
              <Check checked={look.shadow} onChange={(shadow) => change({ shadow })} name="shadow">
                Shadow
              </Check>
              {look.shadow && (
                <>
                  {color("shadowColor", "Shadow colour")}
                  {range("shadowBlur", "Shadow blur")}
                  {range("shadowDistance", "Shadow distance")}
                </>
              )}
            </Group>

            <Group title="Background">
              <div className="col-span-full">
                <Field label="Picture or video">
                  <input
                    // A new input after "Remove", so the same file can be chosen again.
                    key={backdrop?.path ?? "none"}
                    type="file"
                    name="backdrop"
                    accept={ACCEPT}
                    onChange={(event) => pick(event.target.files?.[0])}
                    // The browser's "No file chosen" would contradict the name shown below.
                    className={`mt-1 block w-full text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded file:border-2 file:border-solid file:border-secondary file:bg-transparent file:px-4 file:font-semibold file:text-foreground ${backdrop ? "text-transparent" : ""}`}
                  />
                </Field>
                {backdrop && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
                    <span className="min-w-0 flex-1 truncate" title={backdrop.name}>
                      In use: {backdrop.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setProblem("");
                        onBackdrop(null);
                      }}
                      className="min-h-11 underline underline-offset-4"
                    >
                      Remove {backdrop.type === "video" ? "video" : "picture"}
                    </button>
                  </div>
                )}
              </div>
              {backdrop ? (
                range("dim", backdrop.type === "video" ? "Darken video" : "Darken picture", "%")
              ) : (
                <>
                  {color("background", "Background colour")}
                  {look.fade !== null && color("fade", "Second colour")}
                  <Check
                    name="fade"
                    checked={look.fade !== null}
                    onChange={(on) => change({ fade: on ? "#1d3a6e" : null })}
                  >
                    Fade into a second colour
                  </Check>
                </>
              )}
            </Group>

            <div role="status" className="mt-4 space-y-2">
              {problem && <Note>{problem}</Note>}
              {!backdrop && isHardToRead(look) && (
                <Note>
                  The text and background are too alike, so the words will be hard to read from a
                  distance.
                </Note>
              )}
              {isSmudged(look) && <Note>Dark letters look cleaner without a dark shadow.</Note>}
              {backdrop && (
                <Note>
                  The {backdrop.type === "video" ? "video" : "picture"} goes inside the file you
                  download. Use only one you have permission to show.
                </Note>
              )}
              {isGoogleFont(look.font) && (
                <Note>
                  FreeShow fetches {look.font} from Google, so the computer that projects must be
                  online. Without internet it shows another font.
                </Note>
              )}
            </div>
            <p className="mt-4 text-muted">
              FreeShow makes the letters smaller on a slide where the words would not fit.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => ref.current?.close()}
                className="min-h-12 rounded bg-accent px-6 text-lg font-semibold text-white hover:bg-accent-deep"
              >
                Done
              </button>
              <button
                type="button"
                disabled={isPlain(look) && !backdrop}
                onClick={() => {
                  setProblem("");
                  onLook(PLAIN);
                  onBackdrop(null);
                }}
                className={plainButton}
              >
                Use FreeShow’s design
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}

type PreviewProps = {
  look: Look;
  backdrop: ShownBackdrop | null;
  text: string;
  onBroken: () => void;
};

/** A FreeShow slide at its real 1920 by 1080 size, scaled down to the panel. */
function SlidePreview({ look, backdrop, text, onBroken }: PreviewProps) {
  const [frame, { width }] = useMeasure();
  const box = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);

  // Shrinks long words as FreeShow does.
  useLayoutEffect(() => {
    let current = true;
    const fit = () => {
      if (!current || !box.current?.clientHeight || !words.current) return;
      const tooBig = () =>
        words.current!.offsetHeight > box.current!.clientHeight ||
        words.current!.scrollWidth > box.current!.clientWidth;
      let size = look.size;
      do words.current.style.setProperty("--size", `${size}px`);
      while (tooBig() && (size -= 3) > 10);
    };
    fit();
    // The letters change width when their font arrives.
    document.fonts.ready.then(fit);
    return () => {
      current = false;
    };
  }, [look, text, width]);

  const behind = {
    className: "absolute inset-0 size-full object-cover",
    style: { filter: `brightness(${1 - look.dim / 100})` },
    src: backdrop?.url,
    onError: onBroken,
  };
  // As in FreeShow, only the letters have a height, so a line height below 1 works too.
  const line: CSSProperties =
    look.list === "none"
      ? { fontSize: 0 }
      : { fontSize: "var(--size)", display: "list-item", listStyle: `inside ${look.list}` };

  return (
    <div
      ref={frame}
      role="img"
      aria-label="Preview of a slide"
      className="relative aspect-video w-full overflow-hidden rounded border border-line"
      style={{ background: backgroundOf(look) }}
    >
      {backdrop?.type === "video" && <video {...behind} autoPlay loop muted playsInline />}
      {/* eslint-disable-next-line @next/next/no-img-element -- a file from the visitor's computer */}
      {backdrop?.type === "image" && <img {...behind} alt="" />}
      <div
        className="absolute top-0 left-0 h-[1080px] w-[1920px] origin-top-left"
        style={{ transform: `scale(${width / 1920})` }}
      >
        <div
          ref={box}
          className="absolute top-[88px] left-[50px] flex h-[904px] w-[1820px]"
          style={{ alignItems: look.vertical }}
        >
          <div
            ref={words}
            className="w-full leading-[1.1] whitespace-pre-wrap"
            style={{ textAlign: look.align, color: textColor(look) }}
          >
            {text.split("\n").map((words, i) => (
              <div key={i} style={{ ...line, textWrap: look.align === "left" ? "wrap" : "balance" }}>
                <span
                  style={{
                    fontFamily: cssFont(look.font),
                    fontSize: "var(--size)",
                    fontWeight: look.bold ? "bold" : "normal",
                    lineHeight: `${look.lineHeight}em`,
                    letterSpacing: look.letterSpacing,
                    WebkitTextStroke: `${look.outline}px ${look.outlineColor}`,
                    paintOrder: "stroke fill",
                    textShadow: shadowOf(look),
                  }}
                >
                  {words}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-4 border-t border-line pt-1">
      <legend className="pr-3 font-display text-lg font-semibold">{title}</legend>
      <div className="grid items-end gap-x-4 gap-y-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

type CheckProps = {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
};

function Check({ name, checked, onChange, children }: CheckProps) {
  return (
    <label className="flex min-h-12 items-center gap-3">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-6 flex-none accent-accent"
      />
      <span className="font-semibold">{children}</span>
    </label>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="border-l-4 border-accent pl-3">{children}</p>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="font-semibold tabular-nums">{label}</span>
      {children}
    </label>
  );
}
