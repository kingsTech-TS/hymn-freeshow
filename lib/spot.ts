/** Where the visitor keeps the board icon: a side of the screen, and how far down (0 to 1). */
export type Spot = { side: "left" | "right"; down: number };

export type Screen = { width: number; height: number };

export const ICON = 64;
const SIDE_GAP = 12;
const END_GAP = 16;

// The left, because the Add buttons run down the right.
export const FIRST_SPOT: Spot = { side: "left", down: 1 };

const room = (screen: Screen) => Math.max(1, screen.height - ICON - END_GAP * 2);

/** The icon's top left corner on this screen. Always fully on it. */
export function toPixels(spot: Spot, screen: Screen) {
  return {
    x: spot.side === "left" ? SIDE_GAP : screen.width - ICON - SIDE_GAP,
    y: END_GAP + spot.down * room(screen),
  };
}

/** The nearest resting place to where the icon was let go. */
export function toSpot(x: number, y: number, screen: Screen): Spot {
  return {
    side: x + ICON / 2 < screen.width / 2 ? "left" : "right",
    down: Math.min(1, Math.max(0, (y - END_GAP) / room(screen))),
  };
}

export function parseSpot(saved: string | null): Spot {
  try {
    const { side, down } = JSON.parse(saved ?? "") ?? {};
    const valid =
      (side === "left" || side === "right") && typeof down === "number" && down >= 0 && down <= 1;
    return valid ? { side, down } : FIRST_SPOT;
  } catch {
    return FIRST_SPOT;
  }
}
