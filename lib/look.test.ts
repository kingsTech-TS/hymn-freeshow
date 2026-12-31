import { expect, test } from "bun:test";
import { toProject } from "./freeshow";
import type { Hymn } from "./hymns";
import { backgroundOf, isHardToRead, isPlain, type Look, PLAIN, parseLook, shadowOf } from "./look";

// Invented words.
const hymn: Hymn = {
  number: 5,
  title: "Sample",
  author: null,
  sections: [{ label: "Verse 1", text: "one\ntwo\n\nthree" }],
  order: [0],
};
const look: Look = { font: "Lora", size: 120, color: "#112233", background: "#ffffff", fade: "#ddeeff" };
const show = (l: Look) => toProject("x", [hymn], { listSongs: true, look: l }).shows["sss-5"];

test("a design reaches every line and slide, and no template can replace it", () => {
  const { slides, settings } = show(look);
  expect(settings).toMatchObject({ template: null, customFonts: [{ type: "google", name: "Lora" }] });
  expect(Object.keys(slides)).toHaveLength(2);
  for (const slide of Object.values(slides)) {
    expect(slide.settings).toEqual({
      color: "linear-gradient(180deg, #ffffff 0%, #ddeeff 100%)",
    });
    expect(slide.items[0].textFit).toBe("shrinkToFit");
    for (const line of slide.items[0].lines) {
      expect(line.text[0].style).toBe(
        "font-family: 'Lora';font-size: 120px;color: #112233;text-shadow: 0px 0px 0px #000000;",
      );
    }
  }
});

test("without a design FreeShow's default template decides", () => {
  const { slides, settings } = show(PLAIN);
  expect(settings).toMatchObject({ template: "default" });
  expect("customFonts" in settings).toBe(false);
  expect(slides["sss-5-s1"].settings).toEqual({});
  expect(slides["sss-5-s1"].items[0].lines[0].text[0].style).toBe("");
});

test("a font FreeShow already has is not fetched", () => {
  expect("customFonts" in show({ ...look, font: "Georgia" }).settings).toBe(false);
});

test("saved designs are read back, and damaged ones are repaired", () => {
  expect(parseLook(JSON.stringify(look))).toEqual(look);
  for (const bad of [null, "{", "3", "null", '{"font":"x;y","size":9999,"color":"red","fade":1}']) {
    expect(isPlain(parseLook(bad))).toBe(true);
  }
});

test("colours that are hard to read are noticed", () => {
  expect(isHardToRead(PLAIN)).toBe(false);
  expect(isHardToRead({ ...PLAIN, background: "#ffff00" })).toBe(true);
  expect(isHardToRead({ ...PLAIN, fade: "#eeeeee" })).toBe(true);
  expect(shadowOf(PLAIN)).toContain("10px");
  expect(backgroundOf(PLAIN)).toBe("#000000");
});
