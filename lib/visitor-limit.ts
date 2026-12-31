const WINDOW = 60_000;

/** Allows each visitor a number of requests a minute. Held in memory, per server. */
export function visitorLimit(most: number, clock: () => number = Date.now) {
  let window = -1;
  const counts = new Map<string, number>();
  return (visitor: string): boolean => {
    const now = Math.floor(clock() / WINDOW);
    if (now !== window) {
      window = now;
      counts.clear();
    }
    const count = (counts.get(visitor) ?? 0) + 1;
    counts.set(visitor, count);
    return count <= most;
  };
}
