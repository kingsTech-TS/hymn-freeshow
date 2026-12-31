"use client";

import { MotionConfig } from "motion/react";
import VerticalCutReveal from "@/components/fancy/text/vertical-cut-reveal";

export function Title({ children }: { children: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <VerticalCutReveal
        splitBy="characters"
        staggerDuration={0.02}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        wordLevelClassName="pb-1"
      >
        {children}
      </VerticalCutReveal>
    </MotionConfig>
  );
}
