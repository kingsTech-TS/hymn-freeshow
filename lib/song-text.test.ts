import { expect, test } from "bun:test";
import { PLAIN } from "./look";
import { toProject } from "./freeshow";
import { nextNumber, parseSaved } from "./own-songs";
import { parseSong, toSlides } from "./song-text";

// Invented words, not a real song.
const parts = (text: string) => {
  const { sections, order } = parseSong(text);
  return { sections, sung: order.map((i) => sections[i].label) };
};

test("reads headings in the ways people write them", () => {
  const { sections, sung } = parts(
    "[Verse 1: Ann Example]\r\nOne\r\nTwo\r\n\r\n(Chorus)\r\nRing\r\n\r\nVERSE 2:\r\nThree\r\n\r\n" +
      "[Chorus] x2\r\n\r\npre chorus\r\nRise\r\n\r\n[Call - Leader]\r\nAnswer",
  );
  expect(sung).toEqual(["Verse 1", "Chorus", "Verse 2", "Chorus", "Chorus", "Pre-Chorus", "Call"]);
  expect(sections[0].text).toBe("One\nTwo");
  expect(sections).toHaveLength(5);
});

test("without headings, words that come back are the chorus", () => {
  expect(parts("One\n\nRing\n\nTwo\n\n\n\nRing").sung).toEqual([
    "Verse 1",
    "Chorus",
    "Verse 2",
    "Chorus",
  ]);
});

test("different words under one heading are both kept", () => {
  const { sections, sung } = parts("Verse\nOne\n\nVerse\nTwo\n\nVerse\nOne");
  expect(sections.map((s) => s.text)).toEqual(["One", "Two"]);
  expect(sung).toEqual(["Verse", "Verse 2", "Verse"]);
});

test("does not lose words or take lyrics for headings", () => {
  const { sections, sung } = parts("Before\n\nChorus\nV\nVerse of my life\nBridge over water\n\nMore");
  expect(sung).toEqual(["Verse", "Chorus"]);
  expect(sections[1].text).toBe("V\nVerse of my life\nBridge over water\n\nMore");
  expect(parts("[Chorus]").sung).toEqual([]);
  expect(parts("  \n ").sung).toEqual([]);
});

test("splits long parts into even slides", () => {
  expect(toSlides("1\n2\n3\n4\n5", 4)).toEqual(["1\n2\n3", "4\n5"]);
  expect(toSlides("1\n2\n\n3", 4)).toEqual(["1\n2", "3"]);
  expect(toSlides("1\n2\n3\n\n4")).toEqual(["1\n2\n3", "4"]);
});

const song = {
  number: -1,
  title: "Sample",
  author: "Ann",
  ...parseSong("Verse 1\n1\n2\n3\n4\n\nPre-Chorus\nup"),
  own: { id: "abc", words: "", most: 2, copyright: "© Example", ccli: "123" },
};

test("writes an own song for FreeShow, with long parts as linked slides", () => {
  const { project, shows } = toProject("Sunday", [song], { listSongs: true, look: PLAIN });
  expect(project.shows[0].id).toBe("own-abc");
  const show = shows["own-abc"];
  expect(show.name).toBe("Sample");
  expect(show.meta).toMatchObject({ author: "Ann", copyright: "© Example", CCLI: "123" });
  const [verse, pre] = show.layouts[show.settings.activeLayout].slides.map((s) => show.slides[s.id]);
  expect(verse.children).toHaveLength(1);
  expect(show.slides[verse.children![0]].group).toBeNull();
  expect(show.slides[verse.children![0]].items[0].lines[0].text[0].value).toBe("3");
  expect(pre.globalGroup).toBe("pre_chorus");
});

test("saved songs survive, and damaged saves are ignored", () => {
  expect(parseSaved(JSON.stringify([song]))).toEqual([song]);
  for (const bad of [null, "", "{", "{}", "[1]", '[{"number":3}]']) expect(parseSaved(bad)).toEqual([]);
  expect(nextNumber([])).toBe(-1);
  expect(nextNumber([song])).toBe(-2);
});
