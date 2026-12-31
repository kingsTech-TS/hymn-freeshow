"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { cardText } from "@/lib/own-songs";

type Flight = {
  id: number;
  number: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
};

const centre = (element: HTMLElement) => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/** Number cards that fly from an Add button to the hymn board, or to its icon on phones. */
export function useFlights() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [landed, setLanded] = useState(0);
  const nextId = useRef(0);
  const still = useReducedMotion();

  /** `size` is how large the card is when it lands, compared with full size. */
  const launch = (number: number, from: HTMLElement, to: HTMLElement | null, size: number) => {
    if (still || !to) return;
    const start = centre(from);
    const end = centre(to);
    // A board taller than the window: aim for the edge that can be seen.
    const endY = Math.min(end.y, window.innerHeight - 24);
    const id = nextId.current++;
    setFlights((all) => [
      ...all,
      { id, number, x: start.x, y: start.y, dx: end.x - start.x, dy: endY - start.y, size },
    ]);
  };

  const land = (id: number) => {
    setFlights((all) => all.filter((flight) => flight.id !== id));
    setLanded((total) => total + 1);
  };

  const cards = flights.map(({ id, number, x, y, dx, dy, size }) => (
    <motion.span
      key={id}
      aria-hidden="true"
      className="flying-card"
      style={{ left: x, top: y, translate: "-50% -50%" }}
      initial={{ x: 0, y: 0, scale: 0.6, opacity: 0 }}
      animate={{
        x: [0, dx * 0.2, dx],
        y: [0, Math.min(0, dy * 0.5) - 44, dy],
        scale: [0.6, 1.35, size],
        rotate: [0, dx < 0 ? -10 : 10, 0],
        opacity: [0, 1, 1],
      }}
      transition={{ duration: 0.75, times: [0, 0.35, 1], ease: ["easeOut", "easeIn"] }}
      onAnimationComplete={() => land(id)}
    >
      {cardText(number)}
    </motion.span>
  ));

  return { launch, landed, cards, flying: flights.map((flight) => flight.number) };
}
