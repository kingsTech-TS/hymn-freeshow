"use client";

import { useReducedMotion } from "motion/react";
import { SlidingNumber } from "@/components/animate-ui/primitives/texts/sliding-number";

/** A number whose digits roll when it changes. Screen readers get the plain number. */
export function Count({ value }: { value: number }) {
  const still = useReducedMotion();
  const text = value.toLocaleString("en-GB");
  if (still) return text;
  return (
    <>
      <span className="sr-only">{text}</span>
      <SlidingNumber number={value} thousandSeparator="," aria-hidden="true" />
    </>
  );
}
