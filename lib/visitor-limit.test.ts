import { expect, test } from "bun:test";
import { visitorLimit } from "./visitor-limit";

test("limits each visitor, and starts again after a minute", () => {
  let now = 0;
  const allowed = visitorLimit(2, () => now);
  expect([allowed("a"), allowed("a"), allowed("a"), allowed("b")]).toEqual([true, true, false, true]);
  now = 60_000;
  expect(allowed("a")).toBe(true);
});
