"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import VerticalCutReveal from "@/components/fancy/text/vertical-cut-reveal";
import type { Hymn } from "@/lib/hymns";
import { NumberCards } from "./number-cards";

const SECONDS_PER_HYMN = 7;

/** The opening lines that fit the screen: four, or two when they are long enough to wrap. */
function opening(hymn: Hymn): string {
  const lines = hymn.sections[0].text.split("\n").slice(0, 4);
  return lines.slice(0, lines.some((line) => line.length > 38) ? 2 : 4).join("\n");
}

const pick = (hymns: Hymn[]) => hymns[Math.floor(Math.random() * hymns.length)];

/** The empty board: a screen that plays through hymns until one is added. */
export function BoardScreen({ hymns, onAdd }: { hymns: Hymn[]; onAdd: (number: number) => void }) {
  const [hymn, setHymn] = useState(() => pick(hymns));
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const still = useReducedMotion();
  const screen = useRef<HTMLDivElement>(null);
  const visible = useInView(screen);
  const playing = visible && !stopped && !held && !still;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setHymn(pick(hymns)), SECONDS_PER_HYMN * 1000);
    return () => clearTimeout(timer);
  }, [playing, hymn, hymns]);

  // Hold the hymn while someone points at it, so it cannot change under their hand.
  const hold = {
    onPointerEnter: (event: PointerEvent) => setHeld(event.pointerType === "mouse"),
    onPointerLeave: () => setHeld(false),
  };

  return (
    <div ref={screen}>
      <div {...hold}>
        <div className="board-row flex justify-center pt-4">
          <NumberCards number={hymn.number} size={46} slots={4} />
        </div>
        <div className="board-screen grid h-64 place-items-center overflow-hidden px-4 text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={hymn.number}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="w-full"
            >
              <VerticalCutReveal
                splitBy="lines"
                staggerDuration={0.22}
                transition={{ type: "spring", stiffness: 120, damping: 22, delay: 0.35 }}
                containerClassName="items-center gap-1 text-base leading-snug sm:text-lg"
                wordLevelClassName="max-w-full"
              >
                {opening(hymn)}
              </VerticalCutReveal>
              {hymn.author && <p className="mt-3 text-base text-white/75">{hymn.author}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="bg-secondary-deep p-4">
        <p>
          Your board is empty. Choose <strong>Add</strong> beside a hymn, or add the one on the
          screen.
        </p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            {...hold}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            onClick={() => onAdd(hymn.number)}
            className="min-h-12 flex-1 rounded border border-white/50 bg-accent px-4 text-lg font-semibold text-white tabular-nums hover:bg-accent-deep"
          >
            Add hymn {hymn.number}
          </button>
          {!still && (
            <button
              type="button"
              onClick={() => setStopped(!stopped)}
              className="min-h-12 w-24 rounded border border-white/50 font-semibold hover:bg-black/25"
            >
              {stopped ? "Play" : "Pause"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
