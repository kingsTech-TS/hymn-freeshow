import type { KeyboardEvent } from "react";

const PARTS = ["Verse", "Pre-Chorus", "Chorus", "Bridge", "Intro", "Outro", "Tag"];

const small =
  "min-h-11 rounded border border-white/50 px-3 font-semibold text-white hover:bg-white hover:text-black disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-white";

type Props = {
  name: string;
  text: string;
  /** Absent for a slide that is not in the song yet. */
  slide?: {
    /** How often its part is sung. */
    times: number;
    onMove: (step: -1 | 1, button: HTMLElement) => void;
    isFirst: boolean;
    isLast: boolean;
    onRepeat: () => void;
    onRemove: () => void;
  };
  onChange: (change: { name?: string; text?: string }) => void;
  onDone: () => void;
  onCancel: () => void;
};

/** One slide of the preview, opened for changes. It sits inside the song's form. */
export function SlideEditor({ name, text, slide, onChange, onDone, onCancel }: Props) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    onCancel();
  };

  return (
    <div
      role="group"
      aria-label={slide ? "Edit slide" : "New slide"}
      onKeyDown={onKeyDown}
      className="board-screen rounded p-3 text-white outline-3 outline-accent"
    >
      <label className="block max-w-60">
        <span className="font-semibold">Part</span>
        <input
          list="part-names"
          maxLength={40}
          value={name}
          onChange={(event) => onChange({ name: event.target.value })}
          onKeyDown={(event) => {
            // Enter would send the whole song form.
            if (event.key !== "Enter") return;
            event.preventDefault();
            onDone();
          }}
          className="mt-1 h-11 w-full rounded border border-white/50 bg-black/40 px-3 text-lg"
        />
      </label>
      <datalist id="part-names">
        {PARTS.map((part) => (
          <option key={part} value={part} />
        ))}
      </datalist>

      <label className="mt-3 block">
        <span className="font-semibold">Words on this slide</span>
        <textarea
          autoFocus
          rows={Math.max(4, text.split("\n").length + 1)}
          maxLength={4000}
          value={text}
          onChange={(event) => onChange({ text: event.target.value })}
          className="mt-1 w-full rounded border border-white/50 bg-black/40 px-3 py-2 text-center text-lg leading-normal"
        />
      </label>
      <p className="mt-1 text-base text-white/80">
        Leave an empty line to split the slide in two.
        {slide && slide.times > 1 &&
          ` This part is sung ${slide.times} times, and your changes show each time.`}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onDone}
          className="min-h-11 rounded bg-accent px-5 font-semibold text-white hover:bg-accent-deep"
        >
          Done
        </button>
        <button type="button" onClick={onCancel} className={small}>
          Cancel
        </button>
      </div>
      {slide && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-white/25 pt-3">
          <button
            type="button"
            disabled={slide.isFirst}
            onClick={(event) => slide.onMove(-1, event.currentTarget)}
            className={small}
          >
            Move part earlier
          </button>
          <button
            type="button"
            disabled={slide.isLast}
            onClick={(event) => slide.onMove(1, event.currentTarget)}
            className={small}
          >
            Move part later
          </button>
          <button type="button" onClick={slide.onRepeat} className={small}>
            Sing part again at the end
          </button>
          <button type="button" onClick={slide.onRemove} className={small}>
            Remove slide
          </button>
        </div>
      )}
    </div>
  );
}
