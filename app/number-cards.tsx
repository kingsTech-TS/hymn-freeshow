import SplitFlapText from "@/components/react-bits/split-flap-text";
import { cardText } from "@/lib/own-songs";

/** A hymn number on white cards that flip to each new digit. Own songs show a note. */
export function NumberCards({ number, size, slots = 0 }: { number: number; size: number; slots?: number }) {
  return (
    <div className="flex-none" aria-hidden="true">
      <SplitFlapText
        text={cardText(number)}
        charset="numeric"
        padTo={slots}
        align="right"
        loop={false}
        flipsPerChar={3}
        flipDuration={0.11}
        stagger={0.07}
        tileColor="#fdfcf9"
        textColor="#17110d"
        tileRadius="2px 2px 0 0"
        gap={2}
        depth={0.3}
        fontSize={size}
        className="number-cards align-bottom"
      />
    </div>
  );
}
