import type { Hymn } from "./hymns";
import type { Backdrop } from "./backdrop";
import { backgroundOf, isGoogleFont, isPlain, type Look, shadowOf, textColor } from "./look";
import { toSlides } from "./song-text";

/*
 * FreeShow's .project file: one JSON file holding any number of songs.
 * https://freeshow.app/docs/format-project and /docs/format-show, checked
 * against the importer inside FreeShow 1.6.8.
 */

// FreeShow's own default text box.
const TEXT_BOX = "top:88px;left:50px;height:904px;width:1820px;";

/** FreeShow colours and shortcuts these groups; other names stay as plain labels. */
const GLOBAL_GROUPS: Record<string, string> = {
  verse: "verse",
  chorus: "chorus",
  "pre-chorus": "pre_chorus",
  bridge: "bridge",
  tag: "tag",
  intro: "intro",
  outro: "outro",
};

// Fixed ids, so importing a song again updates it instead of adding a copy.
const showId = (hymn: Hymn) => (hymn.own ? `own-${hymn.own.id}` : `sss-${hymn.number}`);

type Slide = {
  group: string | null;
  color: null;
  globalGroup?: string;
  settings: { color?: string };
  notes: string;
  items: {
    type: "text";
    style: string;
    align: string;
    textFit?: "shrinkToFit";
    list?: { enabled: true; style: string };
    lines: { align: string; text: { value: string; style: string }[] }[];
  }[];
  children?: string[];
};

const textStyle = (look: Look) =>
  Object.entries({
    "font-family": `'${look.font}'`,
    "font-size": `${look.size}px`,
    ...(look.bold && { "font-weight": "bold" }),
    color: textColor(look),
    "line-height": `${look.lineHeight}em`,
    ...(look.letterSpacing && { "letter-spacing": `${look.letterSpacing}px` }),
    ...(look.outline && {
      "-webkit-text-stroke-width": `${look.outline}px`,
      "-webkit-text-stroke-color": look.outlineColor,
    }),
    "text-shadow": shadowOf(look),
  })
    .map(([name, value]) => `${name}: ${value};`)
    .join("");

/** `look` is null when FreeShow's own template decides. */
const toSlide = (text: string, look: Look | null): Slide => ({
  // FreeShow shows a slide without a group as part of the one before it.
  group: null,
  color: null,
  settings: look ? { color: backgroundOf(look) } : {},
  notes: "",
  items: [
    {
      type: "text",
      style: TEXT_BOX,
      align: look ? `align-items: ${look.vertical};` : "",
      ...(look && { textFit: "shrinkToFit" }),
      ...(look && look.list !== "none" && { list: { enabled: true, style: look.list } }),
      lines: text
        .split("\n")
        .map((value) => ({
          align: look ? `text-align: ${look.align};` : "",
          text: [{ value, style: look ? textStyle(look) : "" }],
        })),
    },
  ],
});

function toShow(hymn: Hymn, created: number, look: Look | null, backdrop?: Backdrop | null) {
  const id = showId(hymn);
  const slideId = (index: number) => `${id}-s${index + 1}`;
  const layoutId = `${id}-layout`;

  const slides: Record<string, Slide> = {};
  hymn.sections.forEach((section, index) => {
    const globalGroup = GLOBAL_GROUPS[section.label.toLowerCase().split(" ")[0]];
    const [first, ...rest] = toSlides(section.text, hymn.own?.most);
    const children = rest.map((_, part) => `${slideId(index)}-${part + 2}`);
    slides[slideId(index)] = {
      ...toSlide(first, look),
      group: section.label,
      ...(globalGroup && { globalGroup }),
      ...(children.length > 0 && { children }),
    };
    rest.forEach((text, part) => (slides[children[part]] = toSlide(text, look)));
  });

  const number = hymn.own ? null : String(hymn.number);
  return {
    name: number ? `${number} - ${hymn.title}` : hymn.title,
    category: "song",
    settings: {
      activeLayout: layoutId,
      // FreeShow applies a song's template each time it opens, which would undo the design.
      template: look ? null : "default",
      ...(look && isGoogleFont(look.font) && { customFonts: [{ type: "google", name: look.font }] }),
    },
    timestamps: { created, modified: created, used: null },
    quickAccess: number ? { number } : {},
    meta: {
      ...(number && { number }),
      title: hymn.title,
      ...(hymn.author && { author: hymn.author }),
      ...(hymn.own?.copyright && { copyright: hymn.own.copyright }),
      ...(hymn.own?.ccli && { CCLI: hymn.own.ccli }),
    },
    slides,
    layouts: {
      [layoutId]: {
        name: "Default",
        notes: "",
        slides: hymn.order.map((index, at) => ({
          id: slideId(index),
          // FreeShow keeps a background on until a later slide changes it.
          ...(backdrop && at === 0 && { background: "backdrop" }),
        })),
      },
    },
    media: backdrop
      ? {
          backdrop: {
            name: "Background",
            path: backdrop.path,
            type: backdrop.type,
            loop: true,
            muted: true,
          },
        }
      : {},
  };
}

export function toProject(
  name: string,
  hymns: Hymn[],
  options: { listSongs: boolean; look: Look; backdrop?: Backdrop | null },
) {
  const { backdrop } = options;
  const look = isPlain(options.look) ? null : options.look;
  const now = Date.now();
  return {
    project: {
      name,
      created: now,
      modified: now,
      parent: "/",
      // The whole book would make an unusable running order, so point to the library.
      shows: options.listSongs
        ? hymns.map((hymn) => ({ id: showId(hymn) }))
        : [{ id: "sss-note", type: "section", name: "The hymns are in the Shows tab", notes: "" }],
    },
    categories: { song: { name: "Songs", icon: "song" } },
    shows: Object.fromEntries(hymns.map((hymn) => [showId(hymn), toShow(hymn, now, look, backdrop)])),
    ...(backdrop && {
      // The files that travel with the project. See `toZip`.
      files: [backdrop.path],
      media: {
        [backdrop.path]: {
          fit: "cover",
          videoType: "background",
          ...(options.look.dim > 0 && { filter: `brightness(${1 - options.look.dim / 100})` }),
        },
      },
    }),
  };
}

/**
 * A project with its background, as FreeShow packs them: a zip of data.json and the files.
 * On import FreeShow saves each file to its own folder and corrects the paths in data.json.
 */
export async function toZip(project: object, { path, file }: Backdrop) {
  const { strToU8, zipSync } = await import("fflate");
  return zipSync({
    "data.json": strToU8(JSON.stringify(project)),
    // Pictures and videos are compressed already.
    [path.split("/").pop()!]: [new Uint8Array(await file.arrayBuffer()), { level: 0 }],
  });
}

export function fileName(name: string): string {
  const safe = name.replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim();
  return `${safe.replace(/[. ]+$/, "") || "Hymns"}.project`;
}
