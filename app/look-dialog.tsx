"use client";

import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";
import useMeasure from "react-use-measure";
import type { Hymn } from "@/lib/hymns";
import {
  backgroundOf,
  FONTS,
  isGoogleFont,
  isHardToRead,
  isPlain,
  type Look,
  PLAIN,
  SIZES,
  shadowOf,
} from "@/lib/look";
import { toSlides } from "@/lib/song-text";
import { cssFont } from "./look-fonts";

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  look: Look;
  onLook: (look: Look) => void;
  /** The song whose first slide is shown. */
  sample: Hymn;
};

const field = "mt-1 h-12 w-full rounded border-2 border-secondary bg-main px-3 text-lg text-foreground";

/** Chooses the font, size and colours of every slide in the file. Changes apply at once. */
export function LookDialog({ ref, look, onLook, sample }: Props) {
  const change = (part: Partial<Look>) => onLook({ ...look, ...part });
  return (
    <dialog
      ref={ref}
      aria-labelledby="look-title"
      onClick={(event) => {
        // Only the darkened page around the panel is the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto max-h-[94dvh] w-[min(46rem,calc(100vw-1.5rem))] overflow-y-auto rounded bg-main p-0 text-foreground backdrop:bg-black/70"
    >
      <div className="p-4 sm:p-6">
        <h2 id="look-title" className="font-display text-2xl font-semibold">
          Slide design
        </h2>
        <p className="mt-1 text-muted">Used for every song you download from this page.</p>

        <SlidePreview
          look={look}
          text={toSlides(sample.sections[0].text, sample.own?.most)[0]}
        />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Font">
            <select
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
          <Field label={`Font size: ${look.size}`}>
            <input
              type="range"
              min={SIZES.least}
              max={SIZES.most}
              step={SIZES.step}
              value={look.size}
              onChange={(event) => change({ size: Number(event.target.value) })}
              className="mt-1 h-12 w-full accent-accent"
            />
          </Field>
          <Field label="Text colour">
            <Color value={look.color} onChange={(color) => change({ color })} />
          </Field>
          <Field label="Background colour">
            <Color value={look.background} onChange={(background) => change({ background })} />
          </Field>
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={look.fade !== null}
              onChange={(event) => change({ fade: event.target.checked ? "#1d3a6e" : null })}
              className="size-6 accent-accent"
            />
            <span className="font-semibold">Fade into a second colour</span>
          </label>
          {look.fade !== null && (
            <Field label="Second colour">
              <Color value={look.fade} onChange={(fade) => change({ fade })} />
            </Field>
          )}
        </div>

        <div role="status" className="mt-4 space-y-2">
          {isHardToRead(look) && (
            <p className="border-l-4 border-accent pl-3 font-semibold">
              These colours are close together, so the words will be hard to read from a distance.
            </p>
          )}
          {isGoogleFont(look.font) && (
            <p className="border-l-4 border-accent pl-3">
              FreeShow fetches {look.font} from Google, so the computer that projects must be
              online. Without internet it shows another font.
            </p>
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
            disabled={isPlain(look)}
            onClick={() => onLook(PLAIN)}
            className="min-h-11 rounded border-2 border-secondary px-4 font-semibold hover:bg-secondary hover:text-white disabled:opacity-45"
          >
            Use FreeShow’s design
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** A FreeShow slide at its real 1920 by 1080 size, scaled down to the panel. */
function SlidePreview({ look, text }: { look: Look; text: string }) {
  const [frame, { width }] = useMeasure();
  const box = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLParagraphElement>(null);

  // Shrinks long words as FreeShow does.
  useLayoutEffect(() => {
    let current = true;
    const fit = () => {
      if (!current || !box.current?.clientHeight || !words.current) return;
      const tooBig = () =>
        words.current!.offsetHeight > box.current!.clientHeight ||
        words.current!.scrollWidth > box.current!.clientWidth;
      let size = look.size;
      do words.current.style.fontSize = `${size}px`;
      while (tooBig() && (size -= 3) > 10);
    };
    fit();
    // The letters change width when their font arrives.
    document.fonts.ready.then(fit);
    return () => {
      current = false;
    };
  }, [look, text, width]);

  return (
    <div
      ref={frame}
      role="img"
      aria-label="Preview of a slide"
      className="relative mt-4 aspect-video w-full overflow-hidden rounded border border-line"
      style={{ background: backgroundOf(look) }}
    >
      <div
        className="absolute top-0 left-0 h-[1080px] w-[1920px] origin-top-left"
        style={{ transform: `scale(${width / 1920})` }}
      >
        <div ref={box} className="absolute top-[88px] left-[50px] grid h-[904px] w-[1820px] place-items-center">
          <p
            ref={words}
            className="w-full text-center leading-[1.1] whitespace-pre-line"
            style={{ color: look.color, fontFamily: cssFont(look.font), textShadow: shadowOf(look) }}
          >
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}

function Color({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <input
      type="color"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="mt-1 h-12 w-full cursor-pointer rounded border-2 border-secondary bg-main p-1"
    />
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      {children}
    </label>
  );
}
