"use client";

import { AnimatePresence, motion } from "motion/react";
import { type Ref, useId } from "react";
import type { Hymn } from "@/lib/hymns";
import { songName } from "@/lib/own-songs";
import { BoardScreen } from "./board-screen";
import { Count } from "./count";
import { NumberCards } from "./number-cards";

type Props = {
  ref?: Ref<HTMLElement>;
  className?: string;
  /** Hymns whose cards are still flying to the board: their places wait empty. */
  flying?: number[];
  hymns: Hymn[];
  chosen: Hymn[];
  name: string;
  onName: (name: string) => void;
  onAdd: (number: number) => void;
  onMove: (index: number, step: -1 | 1) => void;
  onRemove: (number: number) => void;
  onClear: () => void;
  onDesign: () => void;
  onDownload: () => void;
};

const iconButton =
  "grid h-11 w-8 flex-none sm:w-9 place-items-center rounded text-xl hover:bg-black/25 disabled:opacity-30";

export function HymnBoard({
  ref,
  className = "",
  flying = [],
  hymns,
  chosen,
  name,
  onName,
  onAdd,
  onMove,
  onRemove,
  onClear,
  onDesign,
  onDownload,
}: Props) {
  const nameId = useId();
  return (
    <section
      ref={ref}
      aria-label="Your chosen hymns"
      className={`hymn-board min-h-0 flex-col overflow-y-auto ${className}`}
    >
      <h2 className="bg-secondary-deep px-4 pt-1 pb-3 text-center font-display text-2xl font-semibold">
        Hymns
      </h2>

      {chosen.length === 0 ? (
        <BoardScreen hymns={hymns} onAdd={onAdd} />
      ) : (
        <motion.ol data-list layoutScroll className="min-h-24 overflow-x-hidden overflow-y-auto">
          <AnimatePresence initial={false} mode="popLayout">
          {chosen.map((hymn, index) => (
            <motion.li
              key={hymn.number}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: 60 }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              className="board-row flex items-end gap-2 pt-2 pl-2 sm:pl-3"
            >
              <div
                // A new key when the card lands, so the numbers flip into view then.
                key={flying.includes(hymn.number) ? "waiting" : "landed"}
                data-card={hymn.number}
                className={flying.includes(hymn.number) ? "invisible" : undefined}
              >
                <NumberCards number={hymn.number} size={32} />
              </div>
              <span
                className="mb-1 line-clamp-2 min-w-0 flex-1 self-center text-base leading-tight"
                title={hymn.title}
              >
                {!hymn.own && <span className="sr-only">{hymn.number}, </span>}
                {hymn.title}
              </span>
              <span className="flex flex-none">
                <button
                  type="button"
                  className={iconButton}
                  disabled={index === 0}
                  onClick={() => onMove(index, -1)}
                  aria-label={`Move ${songName(hymn)} up`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={iconButton}
                  disabled={index === chosen.length - 1}
                  onClick={() => onMove(index, 1)}
                  aria-label={`Move ${songName(hymn)} down`}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => onRemove(hymn.number)}
                  aria-label={`Remove ${songName(hymn)}`}
                >
                  ×
                </button>
              </span>
            </motion.li>
          ))}
          </AnimatePresence>
        </motion.ol>
      )}

      {chosen.length > 0 && (
        <div className="flex-none bg-secondary-deep p-4">
          <label htmlFor={nameId} className="block">
            Name in FreeShow
          </label>
          <input
            id={nameId}
            value={name}
            maxLength={80}
            onChange={(event) => onName(event.target.value)}
            className="mt-1 h-11 w-full rounded bg-card px-3 text-[#17110d]"
          />
          <button
            type="button"
            onClick={onDesign}
            className="mt-3 min-h-11 w-full rounded border border-white/50 px-4 font-semibold hover:bg-black/25"
          >
            Slide design
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="mt-3 min-h-12 w-full rounded border border-white/50 bg-accent px-4 text-lg font-semibold text-white hover:bg-accent-deep"
          >
            Download <Count value={chosen.length} /> {chosen.some((song) => song.own) ? "song" : "hymn"}
            {chosen.length === 1 ? "" : "s"}
          </button>
          <button
            type="button"
            onClick={onClear}
            className="mt-1 min-h-11 w-full rounded underline underline-offset-4 hover:bg-black/25"
          >
            Clear the board
          </button>
        </div>
      )}
    </section>
  );
}
