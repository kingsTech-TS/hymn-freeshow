"use client";

import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";

type Flight = { id: number; number: number; x: number; y: number; dx: number; dy: number };

export type PocketBoardHandle = {
  /** Sends a hymn's number card from the pressed button into the board icon. */
  fly: (number: number, from: HTMLElement) => void;
};

type Props = {
  ref: Ref<PocketBoardHandle>;
  numbers: number[];
  children: ReactNode;
};

const centre = (element: HTMLElement) => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, shown: box.width > 0 };
};

/**
 * On phones and tablets: a floating board icon that opens the hymn board over the page.
 * It sits on the left because the Add buttons run down the right.
 */
export function PocketBoard({ ref, numbers, children }: Props) {
  const [open, setOpen] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [landed, setLanded] = useState(0);
  const icon = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const nextId = useRef(0);
  const still = useReducedMotion();

  useImperativeHandle(ref, () => ({
    fly(number, from) {
      if (still || !icon.current) return;
      const start = centre(from);
      const end = centre(icon.current);
      if (!end.shown) return;
      const id = nextId.current++;
      setFlights((all) => [
        ...all,
        { id, number, x: start.x, y: start.y, dx: end.x - start.x, dy: end.y - start.y },
      ]);
    },
  }));

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  // Wide screens show the board beside the list, so do not leave this one open over it.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  // A hymn counts once its card has landed.
  const count = numbers.filter((n) => !flights.some((flight) => flight.number === n)).length;

  return (
    <div className="lg:hidden">
      <button
        ref={icon}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`Open your hymn board, ${numbers.length} ${numbers.length === 1 ? "hymn" : "hymns"}`}
        className="board-icon fixed bottom-4 left-3 z-20 rounded-xl"
      >
        <motion.span
          key={landed}
          initial={landed ? { scale: 1.3, rotate: -7 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 13 }}
          className="block"
        >
          <svg viewBox="0 0 64 64" className="size-16" aria-hidden="true">
            <rect x="1" y="1" width="62" height="62" rx="11" className="fill-secondary-deep stroke-white/60" strokeWidth="2" />
            <path d="M8 9h48v18H8zM8 33h48v18H8z" className="fill-secondary-light" />
            <path d="M14 12h10v15H14zM27 12h10v15H27zM40 12h10v15H40zM14 36h10v15H14zM27 36h10v15H27z" className="fill-card" />
          </svg>
          {count > 0 && (
            <span className="absolute -top-2 -right-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-white bg-accent px-1.5 text-base leading-none font-semibold text-white tabular-nums">
              {count}
            </span>
          )}
        </motion.span>
      </button>

      {flights.map((flight) => (
        <motion.span
          key={flight.id}
          aria-hidden="true"
          className="flying-card"
          style={{ left: flight.x, top: flight.y, translate: "-50% -50%" }}
          initial={{ x: 0, y: 0, scale: 0.6, opacity: 0 }}
          animate={{
            x: [0, -56, flight.dx],
            y: [0, -44, flight.dy],
            scale: [0.6, 1.35, 0.4],
            rotate: [0, 8, -10],
            opacity: [0, 1, 1],
          }}
          transition={{ duration: 0.75, times: [0, 0.35, 1], ease: ["easeOut", "easeIn"] }}
          onAnimationComplete={() => {
            setFlights((all) => all.filter((other) => other.id !== flight.id));
            setLanded((total) => total + 1);
          }}
        >
          {flight.number}
        </motion.span>
      ))}

      <dialog
        ref={dialog}
        aria-label="Your hymn board"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // Only the darkened page around the board is the dialog itself.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="pocket-board"
      >
        {open && (
          <div className="flex max-h-[92dvh] flex-col">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="mb-2 min-h-11 self-end rounded bg-card px-5 font-semibold text-[#17110d]"
            >
              Close
            </button>
            {children}
          </div>
        )}
      </dialog>
    </div>
  );
}
