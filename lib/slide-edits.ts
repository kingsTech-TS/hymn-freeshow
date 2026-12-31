import { type ParsedSong, readHeading, toSlides } from "./song-text";

/*
 * Changes to a song's slides. Each returns a new song. The pasted words stay the only
 * copy of a song, so the page writes every change back to them with `writeSong`.
 */

export type SongSlide = {
  /** Place of its part in the singing order. */
  at: number;
  /** Which part it belongs to. */
  index: number;
  /** Which slide of that part it is, from 0. */
  part: number;
  label: string;
  text: string;
};

export function slidesOf(song: ParsedSong, most: number): SongSlide[] {
  return song.order.flatMap((index, at) =>
    toSlides(song.sections[index].text, most).map((text, part) => ({
      at,
      index,
      part,
      label: song.sections[index].label,
      text,
    })),
  );
}

/** The words as `parseSong` reads them back: a repeated part is a heading alone. */
export function writeSong({ sections, order }: ParsedSong): string {
  return order
    .map((index, at) => {
      const { label, text } = sections[index];
      return order.indexOf(index) === at ? `[${label}]\n${text}` : `[${label}]`;
    })
    .join("\n\n");
}

const tidy = (text: string) => text.replace(/\n{3,}/g, "\n\n").replace(/^\n+|\s+$/g, "");

/** A part name that reads back as itself and that no other part has. */
function freeLabel(song: ParsedSong, wanted: string, except = -1): string {
  const plain = wanted.replace(/[[\]:–—]/g, " ").replace(/\s+/g, " ").replace(/ - /g, " ").trim();
  const label = readHeading(`[${plain.slice(0, 40)}]`)?.label ?? "Verse";
  const taken = (name: string) => song.sections.some((s, i) => i !== except && s.label === name);
  const base = label.replace(/ \d+$/, "");
  let name = label;
  for (let n = 2; taken(name); n++) name = `${base} ${n}`;
  return name;
}

const withText = (song: ParsedSong, index: number, text: string): ParsedSong => ({
  ...song,
  sections: song.sections.map((s, i) => (i === index ? { ...s, text } : s)),
});

/** Changes one slide. An empty line in the text starts another slide; no text removes it. */
export function editSlide(song: ParsedSong, most: number, slide: SongSlide, text: string) {
  const words = tidy(text);
  if (!words) return removeSlide(song, most, slide);
  if (words === slide.text) return song;
  const slides = toSlides(song.sections[slide.index].text, most);
  slides[slide.part] = words;
  return withText(song, slide.index, slides.join("\n\n"));
}

/** Removes one slide, or this singing of the part when that slide is all there is. */
export function removeSlide(song: ParsedSong, most: number, slide: SongSlide): ParsedSong {
  const slides = toSlides(song.sections[slide.index].text, most);
  if (slides.length > 1) {
    return withText(song, slide.index, slides.filter((_, i) => i !== slide.part).join("\n\n"));
  }
  return { ...song, order: song.order.filter((_, at) => at !== slide.at) };
}

export function renamePart(song: ParsedSong, index: number, name: string): ParsedSong {
  if (!name.trim() || name.trim() === song.sections[index].label) return song;
  const label = freeLabel(song, name, index);
  return { ...song, sections: song.sections.map((s, i) => (i === index ? { ...s, label } : s)) };
}

/** Swaps a part with the one sung before (-1) or after (1) it. */
export function movePart(song: ParsedSong, at: number, step: -1 | 1): ParsedSong {
  const order = [...song.order];
  if (at + step < 0 || at + step >= order.length) return song;
  [order[at], order[at + step]] = [order[at + step], order[at]];
  return { ...song, order };
}

/** Sings a part again at the end, from where it can be moved. */
export function repeatPart(song: ParsedSong, at: number): ParsedSong {
  return { ...song, order: [...song.order, song.order[at]] };
}

export function addPart(song: ParsedSong, name: string, text: string): ParsedSong {
  const words = tidy(text);
  if (!words) return song;
  return {
    sections: [...song.sections, { label: freeLabel(song, name), text: words }],
    order: [...song.order, song.sections.length],
  };
}
