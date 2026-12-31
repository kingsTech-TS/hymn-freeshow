import type { Hymn } from "./hymns";

/*
 * FreeShow's .project file: one JSON file holding any number of songs.
 * https://freeshow.app/docs/format-project and /docs/format-show, checked
 * against the importer inside FreeShow 1.6.8.
 */

// FreeShow's own default text box.
const TEXT_BOX = "top:88px;left:50px;height:904px;width:1820px;";

/** FreeShow colours and shortcuts these groups; other names stay as plain labels. */
const GLOBAL_GROUPS: Record<string, string> = { verse: "verse", chorus: "chorus" };

function toShow(hymn: Hymn, created: number) {
  // Fixed ids, so importing a hymn again updates it instead of adding a copy.
  const slideId = (index: number) => `sss-${hymn.number}-s${index + 1}`;
  const layoutId = `sss-${hymn.number}-layout`;

  const slides = Object.fromEntries(
    hymn.sections.map((section, index) => {
      const globalGroup = GLOBAL_GROUPS[section.label.toLowerCase().split(" ")[0]];
      return [
        slideId(index),
        {
          group: section.label,
          color: null,
          ...(globalGroup && { globalGroup }),
          settings: {},
          notes: "",
          items: [
            {
              type: "text",
              style: TEXT_BOX,
              align: "",
              lines: section.text.split("\n").map((value) => ({
                align: "",
                text: [{ value, style: "" }],
              })),
            },
          ],
        },
      ];
    }),
  );

  const number = String(hymn.number);
  return {
    name: `${number} - ${hymn.title}`,
    category: "song",
    settings: { activeLayout: layoutId, template: "default" },
    timestamps: { created, modified: created, used: null },
    quickAccess: { number },
    meta: {
      number,
      title: hymn.title,
      ...(hymn.author && { author: hymn.author }),
    },
    slides,
    layouts: {
      [layoutId]: {
        name: "Default",
        notes: "",
        slides: hymn.order.map((index) => ({ id: slideId(index) })),
      },
    },
    media: {},
  };
}

export function toProject(name: string, hymns: Hymn[], options: { listSongs: boolean }) {
  const now = Date.now();
  const id = (hymn: Hymn) => `sss-${hymn.number}`;
  return {
    project: {
      name,
      created: now,
      modified: now,
      parent: "/",
      // The whole book would make an unusable running order, so point to the library.
      shows: options.listSongs
        ? hymns.map((hymn) => ({ id: id(hymn) }))
        : [{ id: "sss-note", type: "section", name: "The hymns are in the Shows tab", notes: "" }],
    },
    categories: { song: { name: "Songs", icon: "song" } },
    shows: Object.fromEntries(hymns.map((hymn) => [id(hymn), toShow(hymn, now)])),
  };
}

export function fileName(name: string): string {
  const safe = name.replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim();
  return `${safe.replace(/[. ]+$/, "") || "Hymns"}.project`;
}
