"use client";

import { AnimatePresence, motion } from "motion/react";
import SplitFlapText from "@/components/react-bits/split-flap-text";
import type { Hymn } from "@/lib/hymns";
import { Count } from "./count";

type Props = {
  chosen: Hymn[];
  name: string;
  onName: (name: string) => void;
  onMove: (index: number, step: -1 | 1) => void;
  onRemove: (number: number) => void;
  onClear: () => void;
  onDownload: () => void;
};

const iconButton =
  "grid h-11 w-8 flex-none sm:w-9 place-items-center rounded text-xl hover:bg-black/25 disabled:opacity-30";

export function HymnBoard({ chosen, name, onName, onMove, onRemove, onClear, onDownload }: Props) {
  return (
    <section
      id="board"
      aria-label="Your chosen hymns"
      className="hymn-board scroll-mt-4 lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100dvh-3rem)] lg:flex-col"
    >
      <h2 className="bg-secondary-deep px-4 pt-1 pb-3 text-center font-display text-2xl font-semibold">
        Hymns
      </h2>

      {chosen.length === 0 ? (
        <div>
          <div aria-hidden="true">
            {[0, 1, 2].map((row) => (
              <div key={row} className="board-row h-14" />
            ))}
          </div>
          <p className="px-5 py-5 text-lg">
            The board is empty. Choose <strong>Add</strong> beside a hymn to put its number here.
          </p>
        </div>
      ) : (
        <motion.ol layoutScroll className="min-h-24 overflow-x-hidden lg:overflow-y-auto">
          <AnimatePresence initial={false} mode="popLayout">
          {chosen.map((hymn, index) => (
            <motion.li
              key={hymn.number}
              layout
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 60 }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              className="board-row flex items-end gap-2 pt-2 pl-2 sm:pl-3"
            >
              <div className="flex-none" aria-hidden="true">
                <SplitFlapText
                  text={String(hymn.number)}
                  charset="numeric"
                  padTo={0}
                  loop={false}
                  flipsPerChar={3}
                  flipDuration={0.11}
                  stagger={0.07}
                  tileColor="#fdfcf9"
                  textColor="#17110d"
                  tileRadius="2px 2px 0 0"
                  gap={2}
                  depth={0.3}
                  fontSize={32}
                  className="number-cards align-bottom"
                />
              </div>
              <span
                className="mb-1 line-clamp-2 min-w-0 flex-1 self-center text-base leading-tight"
                title={hymn.title}
              >
                <span className="sr-only">{hymn.number}, </span>
                {hymn.title}
              </span>
              <span className="flex flex-none">
                <button
                  type="button"
                  className={iconButton}
                  disabled={index === 0}
                  onClick={() => onMove(index, -1)}
                  aria-label={`Move hymn ${hymn.number} up`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={iconButton}
                  disabled={index === chosen.length - 1}
                  onClick={() => onMove(index, 1)}
                  aria-label={`Move hymn ${hymn.number} down`}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => onRemove(hymn.number)}
                  aria-label={`Remove hymn ${hymn.number}`}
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
        <div className="bg-secondary-deep p-4">
          <label htmlFor="project-name" className="block">
            Name in FreeShow
          </label>
          <input
            id="project-name"
            value={name}
            maxLength={80}
            onChange={(event) => onName(event.target.value)}
            className="mt-1 h-11 w-full rounded bg-card px-3 text-[#17110d]"
          />
          <button
            type="button"
            onClick={onDownload}
            className="mt-3 min-h-12 w-full rounded border border-white/50 bg-accent px-4 text-lg font-semibold text-white hover:bg-accent-deep"
          >
            Download <Count value={chosen.length} /> {chosen.length === 1 ? "hymn" : "hymns"}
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
