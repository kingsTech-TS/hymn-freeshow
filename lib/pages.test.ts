import { expect, test } from "bun:test";
import { pageCount, pageSlots, readView, viewHref } from "./pages";

test("counts pages, with at least one", () => {
  expect([0, 1, 20, 21, 1092].map(pageCount)).toEqual([1, 1, 1, 2, 55]);
});

test("every page is reachable and the row keeps its length", () => {
  expect(pageSlots(1, 3)).toEqual([1, 2, 3]);
  expect(pageSlots(20, 55)).toEqual([1, "gap-start", 19, 20, 21, "gap-end", 55]);
  for (let page = 1; page <= 55; page++) {
    const slots = pageSlots(page, 55);
    expect(slots).toHaveLength(7);
    expect(new Set(slots).size).toBe(7);
    for (const near of [page - 1, page, page + 1]) {
      if (near >= 1 && near <= 55) expect(slots).toContain(near);
    }
  }
});

test("the address keeps the search and page, and ignores bad pages", () => {
  const view = { query: "praise & joy", page: 3 };
  expect(readView(viewHref(view).slice(1))).toEqual(view);
  expect(viewHref({ query: " ", page: 1 })).toBe("/");
  const adding = { query: "", page: 1, adding: true };
  expect(readView(viewHref(adding).slice(1))).toEqual(adding);
  for (const bad of ["?page=-2", "?page=abc", "?page=1.5", ""]) expect(readView(bad).page).toBe(1);
});
