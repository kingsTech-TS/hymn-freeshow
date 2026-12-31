import { expect, test } from "bun:test";
import { fileName, toProject } from "./freeshow";
import { parseFeed } from "./hymns";
import { PLAIN } from "./look";
import { buildIndex, normalize, search } from "./search";

// Invented text, not real hymns.
const feed = {
  services: [
    {
      items: [
        {
          id: "sss-23",
          title: "23 - Oh, test the sample",
          artist: "Ann Example",
          lyrics:
            "[Verse 1]\nFirst line one\nFirst line two\n\n[Chorus]\nRefrain here\n\n" +
            "[Verse 2]\nSecond line\n\n[Chorus]\nRefrain here",
        },
        { id: "sss-2", title: "2 - Another sample", lyrics: "[Verse 1]\nThe river’s edge" },
        { id: "sss-9", title: "9 - No words" },
      ],
    },
  ],
};
const hymns = parseFeed(feed);
const index = buildIndex(hymns);
const numbers = (query: string) => search(index, query).map((h) => h.number);

test("reads the feed, keeping a repeated chorus once", () => {
  expect(hymns.map((h) => h.number)).toEqual([2, 23]);
  expect(hymns[1].title).toBe("Oh, test the sample");
  expect(hymns[1].sections.map((s) => s.label)).toEqual(["Verse 1", "Chorus", "Verse 2"]);
  expect(hymns[1].order).toEqual([0, 1, 2, 1]);
});

test("searches numbers, titles, authors and lyrics", () => {
  expect(normalize("Oh, Sauveur’s  été!")).toBe("oh sauveurs ete");
  expect(numbers("2")).toEqual([2, 23]);
  expect(numbers("23, 2")).toEqual([23, 2]);
  expect(numbers("oh test")).toEqual([23]);
  expect(numbers("example")).toEqual([23]);
  expect(numbers("rivers edge")).toEqual([2]);
  expect(numbers("refrain ann")).toEqual([23]);
  expect(numbers("missing")).toEqual([]);
  expect(numbers("")).toEqual([2, 23]);
});

test("writes a FreeShow project in the chosen order", () => {
  const { project, shows } = toProject("Sunday", [hymns[1], hymns[0]], { listSongs: true, look: PLAIN });
  expect(project.shows.map((s) => s.id)).toEqual(["sss-23", "sss-2"]);
  const show = shows["sss-23"];
  const played = show.layouts[show.settings.activeLayout].slides.map((s) => show.slides[s.id]);
  expect(played.map((s) => s.group)).toEqual(["Verse 1", "Chorus", "Verse 2", "Chorus"]);
  expect(played[0].items[0].lines.map((l) => l.text[0].value)).toEqual([
    "First line one",
    "First line two",
  ]);
});

test("the whole book goes to the library, not the running order", () => {
  const { project, shows } = toProject("Book", hymns, { listSongs: false, look: PLAIN });
  expect(project.shows).toHaveLength(1);
  expect(Object.keys(shows)).toHaveLength(2);
});

test("file names are safe on Windows", () => {
  expect(fileName('Sunday 3/1: "am"')).toBe("Sunday 3 1 am.project");
  expect(fileName("..")).toBe("Hymns.project");
});
