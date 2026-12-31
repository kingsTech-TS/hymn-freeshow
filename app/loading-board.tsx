"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { NumberCards } from "./number-cards";

const MS_PER_ROW = 900;
const HIGHEST = 1200;

/** Shown while the hymns load: a hymn board that keeps changing its numbers, a row at a time. */
export function LoadingBoard() {
  // Fixed at first, so that the server and the browser draw the same board.
  const [{ numbers }, setBoard] = useState({ numbers: [23, 417, 1080], row: 0 });
  const still = useReducedMotion();

  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => {
      const next = 1 + Math.floor(Math.random() * HIGHEST);
      setBoard(({ numbers, row }) => ({
        numbers: numbers.map((number, i) => (i === row ? next : number)),
        row: (row + 1) % numbers.length,
      }));
    }, MS_PER_ROW);
    return () => clearInterval(timer);
  }, [still]);

  return (
    <div className="loading-board px-4 py-12 text-center">
      <div aria-hidden="true" className="hymn-board mx-auto w-64">
        <p className="bg-secondary-deep pt-1 pb-3 font-display text-2xl font-semibold">Hymns</p>
        {numbers.map((number, i) => (
          <div key={i} className="board-row flex justify-center pt-3">
            <NumberCards number={number} size={46} slots={4} />
          </div>
        ))}
      </div>
      <p role="status" className="mt-6 text-lg">
        Loading the hymns. This can take up to a minute.
      </p>
    </div>
  );
}
