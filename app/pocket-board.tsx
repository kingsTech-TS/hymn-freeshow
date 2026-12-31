"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { parseSpot, type Spot, toPixels, toSpot } from "@/lib/spot";

const STORAGE_KEY = "board-icon";

const screenSize = () => ({ width: window.innerWidth, height: window.innerHeight });

function savedSpot(): Spot {
  try {
    return parseSpot(localStorage.getItem(STORAGE_KEY));
  } catch {
    return parseSpot(null);
  }
}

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
 * Visitors can drag the icon up, down or to the other side, and it stays where they put it.
 */
export function PocketBoard({ ref, numbers, children }: Props) {
  const [open, setOpen] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [landed, setLanded] = useState(0);
  const icon = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const nextId = useRef(0);
  const still = useReducedMotion();
  const [spot, setSpot] = useState(savedSpot);
  const x = useMotionValue(toPixels(spot, screenSize()).x);
  const y = useMotionValue(toPixels(spot, screenSize()).y);
  const dragged = useRef(false);

  const settle = (next: Spot) => {
    setSpot(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Private browsing can refuse storage; the icon still stays until the page closes.
    }
    const to = toPixels(next, screenSize());
    const spring = { type: "spring", stiffness: 420, damping: 32 } as const;
    animate(x, to.x, still ? { duration: 0 } : spring);
    animate(y, to.y, still ? { duration: 0 } : spring);
  };

  // Turning the phone, or its address bar sliding away, changes the space there is.
  useEffect(() => {
    const place = () => {
      const to = toPixels(spot, screenSize());
      x.set(to.x);
      y.set(to.y);
    };
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [spot, x, y]);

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

  const other = spot.side === "left" ? "right" : "left";

  // A hymn counts once its card has landed.
  const count = numbers.filter((n) => !flights.some((flight) => flight.number === n)).length;

  return (
    <div className="lg:hidden">
      <motion.button
        ref={icon}
        type="button"
        drag
        dragMomentum={false}
        style={{ x, y }}
        whileDrag={{ scale: 1.12 }}
        onPointerDown={() => {
          dragged.current = false;
        }}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={() => settle(toSpot(x.get(), y.get(), screenSize()))}
        onClick={(event) => {
          // Letting go after a drag is not a tap. Keyboards send a click with no detail.
          if (dragged.current && event.detail > 0) return;
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-label={`Open your hymn board, ${numbers.length} ${numbers.length === 1 ? "hymn" : "hymns"}`}
        className="board-icon fixed top-0 left-0 z-20 cursor-grab rounded-xl select-none active:cursor-grabbing"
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
      </motion.button>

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
            <div className="mb-2 flex flex-none justify-between gap-2">
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="order-last min-h-11 rounded bg-card px-5 font-semibold text-[#17110d]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  settle({ ...spot, side: other });
                  dialog.current?.close();
                }}
                className="min-h-11 rounded border border-white/60 bg-black/60 px-4 text-base text-white"
              >
                Move icon to the {other}
              </button>
            </div>
            {children}
          </div>
        )}
      </dialog>
    </div>
  );
}
