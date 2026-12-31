import { expect, test } from "bun:test";
import {
  addPart,
  editSlide,
  movePart,
  removeSlide,
  renamePart,
  repeatPart,
  slidesOf,
  writeSong,
} from "./slide-edits";
import { type ParsedSong, parseSong } from "./song-text";

// Invented words.
const song = parseSong("Verse 1\n1\n2\n3\n4\n\nChorus\nring\n\nVerse 2\nb\n\nChorus\n\n[Call]\nhey");
const show = (s: ParsedSong) => slidesOf(s, 2).map((x) => `${x.label}:${x.text.replace(/\n/g, "/")}`);
/** What the page does after every change: write the words, then read them again. */
const again = (s: ParsedSong) => {
  const back = parseSong(writeSong(s));
  expect(show(back)).toEqual(show(s));
  return show(back);
};
const at = (s: ParsedSong, n: number) => slidesOf(s, 2)[n];

test("writing and reading a song changes nothing", () => {
  expect(again(song)).toEqual([
    "Verse 1:1/2",
    "Verse 1:3/4",
    "Chorus:ring",
    "Verse 2:b",
    "Chorus:ring",
    "Call:hey",
  ]);
  again(parseSong("One\n\nRing\n\nTwo\n\nRing"));
});

test("changing a repeated slide changes it everywhere", () => {
  expect(again(editSlide(song, 2, at(song, 2), "sing")).filter((s) => s === "Chorus:sing")).toHaveLength(2);
  expect(editSlide(song, 2, at(song, 0), "1\n2")).toBe(song);
});

test("an empty line splits a slide, and no text removes it", () => {
  expect(again(editSlide(song, 2, at(song, 0), "1\n\n\n2\n")).slice(0, 3)).toEqual([
    "Verse 1:1",
    "Verse 1:2",
    "Verse 1:3/4",
  ]);
  expect(again(editSlide(song, 2, at(song, 0), "  \n "))[0]).toBe("Verse 1:3/4");
});

test("removing a chorus leaves its other singings, even when the first goes", () => {
  const less = removeSlide(song, 2, at(song, 2));
  expect(again(less).filter((s) => s === "Chorus:ring")).toHaveLength(1);
});

test("parts can be moved, repeated, added and renamed", () => {
  expect(again(movePart(song, 1, -1))[0]).toBe("Chorus:ring");
  expect(movePart(song, 0, -1)).toBe(song);
  expect(again(repeatPart(song, 0)).slice(-2)).toEqual(["Verse 1:1/2", "Verse 1:3/4"]);
  expect(again(addPart(song, "Verse 1", "new")).at(-1)).toBe("Verse 3:new");
  expect(again(renamePart(song, 1, "Bridge"))[2]).toBe("Bridge:ring");
  for (const odd of ["Verse 1", "refrain", "A [b]: c - d – e", "]", "x".repeat(200)]) {
    again(renamePart(song, 0, odd));
    again(renamePart(song, 1, odd));
  }
});

test("two parts may have the same words and stay apart", () => {
  const twin = editSlide(song, 2, slidesOf(song, 2).find((s) => s.label === "Verse 2")!, "1\n2\n\n3\n4");
  expect(again(twin).some((s) => s.startsWith("Verse 2:"))).toBe(true);
});
