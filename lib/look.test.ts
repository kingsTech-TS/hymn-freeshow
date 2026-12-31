import { expect, test } from "bun:test";
import { strFromU8, unzipSync } from "fflate";
import { type Backdrop, toBackdrop } from "./backdrop";
import { toProject, toZip } from "./freeshow";
import type { Hymn } from "./hymns";
import { backgroundOf, isHardToRead, isPlain, type Look, isSmudged, PLAIN, parseLook, shadowOf, textColor } from "./look";

// Invented words.
const hymn: Hymn = {
  number: 5,
  title: "Sample",
  author: null,
  sections: [{ label: "Verse 1", text: "one\ntwo\n\nthree" }],
  order: [0],
};
const look: Look = { ...PLAIN, font: "Lora", size: 120, color: "#112233", background: "#ffffff", fade: "#ddeeff" };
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
        "font-family: 'Lora';font-size: 120px;color: #112233;line-height: 1.1em;text-shadow: 2px 2px 10px #000000;",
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
  expect(isHardToRead({ ...PLAIN, opacity: 20 })).toBe(true);
  expect(isSmudged(look)).toBe(true);
  expect(isSmudged({ ...look, shadow: false })).toBe(false);
  expect(shadowOf({ ...look, shadow: false })).toBe("0px 0px 0px rgb(0 0 0 / 0)");
  expect(textColor({ ...PLAIN, opacity: 50 })).toBe("rgb(255 255 255 / 0.5)");
  expect(backgroundOf(PLAIN)).toBe("#000000");
});

test("every text setting is written the way FreeShow stores it", () => {
  const item = show({
    ...PLAIN,
    bold: true,
    align: "left",
    vertical: "flex-end",
    letterSpacing: 4,
    lineHeight: 1.5,
    outline: 6,
    outlineColor: "#ff0000",
    list: "decimal",
  }).slides["sss-5-s1"].items[0];
  expect(item.align).toBe("align-items: flex-end;");
  expect(item.list).toEqual({ enabled: true, style: "decimal" });
  expect(item.lines[0].align).toBe("text-align: left;");
  for (const part of [
    "font-weight: bold;",
    "line-height: 1.5em;",
    "letter-spacing: 4px;",
    "-webkit-text-stroke-width: 6px;",
    "-webkit-text-stroke-color: #ff0000;",
  ]) {
    expect(item.lines[0].text[0].style).toContain(part);
  }
});

test("a background picture is on the first slide and travels in the zip", async () => {
  const file = new File(["picture"], "My sunset.JPG", { type: "image/jpeg", lastModified: 7 });
  const backdrop = toBackdrop(file) as Backdrop;
  expect(backdrop).toMatchObject({ path: "hymn-freeshow/background-7-7.jpg", type: "image" });
  const song = { ...hymn, order: [0, 0] };
  const project = toProject("x", [song], { listSongs: true, look: { ...PLAIN, dim: 40 }, backdrop });
  const saved = project.shows["sss-5"];
  expect(saved.layouts["sss-5-layout"].slides).toEqual([
    { id: "sss-5-s1", background: "backdrop" },
    { id: "sss-5-s1" },
  ]);
  expect(saved.media.backdrop).toMatchObject({ path: backdrop.path, type: "image", loop: true });
  expect(project.media![backdrop.path]).toMatchObject({ fit: "cover", filter: "brightness(0.6)" });
  const files = unzipSync(await toZip(project, backdrop));
  expect(Object.keys(files)).toEqual(["data.json", "background-7-7.jpg"]);
  expect(strFromU8(files["background-7-7.jpg"])).toBe("picture");
  expect(JSON.parse(strFromU8(files["data.json"])).files).toEqual([backdrop.path]);
});

test("files that cannot be a background are refused", () => {
  expect(typeof toBackdrop(new File(["x"], "a.pdf", { type: "application/pdf" }))).toBe("string");
});
