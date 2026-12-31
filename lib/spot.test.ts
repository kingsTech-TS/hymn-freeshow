import { expect, test } from "bun:test";
import { FIRST_SPOT, ICON, parseSpot, toPixels, toSpot } from "./spot";

const phone = { width: 360, height: 740 };

test("the icon settles at the nearest side and stays on every screen", () => {
  expect(toSpot(100, 300, phone).side).toBe("left");
  expect(toSpot(200, 300, phone).side).toBe("right");
  for (const [x, y] of [[-500, -500], [900, 2000], [150, 300]]) {
    for (const screen of [phone, { width: 740, height: 360 }, { width: 320, height: 90 }]) {
      const at = toPixels(toSpot(x, y, phone), screen);
      expect(at.x).toBeGreaterThanOrEqual(0);
      expect(at.x + ICON).toBeLessThanOrEqual(screen.width);
      expect(at.y).toBeGreaterThanOrEqual(0);
      expect(at.y + ICON).toBeLessThanOrEqual(screen.height);
    }
  }
});

test("a place is kept, and damaged saves are ignored", () => {
  const spot = toSpot(290, 300, phone);
  expect(toPixels(spot, phone).y).toBeCloseTo(300);
  expect(parseSpot(JSON.stringify(spot))).toEqual(spot);
  for (const bad of [null, "", "null", "{", '{"side":"top","down":0}', '{"side":"left","down":9}']) {
    expect(parseSpot(bad)).toEqual(FIRST_SPOT);
  }
});
