import type { Hymn } from "./hymns";

export type ParsedSong = Pick<Hymn, "sections" | "order">;

const KINDS: [RegExp, string][] = [
  [/^(verse|stanza|v)$/, "Verse"],
  [/^(chorus|refrain|hook)$/, "Chorus"],
  [/^pre[- ]?chorus$/, "Pre-Chorus"],
  [/^post[- ]?chorus$/, "Post-Chorus"],
  [/^bridge$/, "Bridge"],
  [/^intro$/, "Intro"],
  [/^(outro|ending|coda)$/, "Outro"],
  [/^(tag|vamp)$/, "Tag"],
  [/^interlude$/, "Interlude"],
];
const PART =
  "verse|stanza|v(?=\\s*\\d)|chorus|refrain|hook|pre[- ]?chorus|post[- ]?chorus|bridge|intro|outro|ending|coda|tag|vamp|interlude";
const TIMES = "\\(?\\s*(?:[x×]\\s*(\\d)|(\\d)\\s*[x×])\\s*\\)?";
// "Verse 2", "Chorus:", "(Bridge) x2"
const PLAIN = new RegExp(`^\\(?\\s*(${PART})\\s*(\\d{1,2})?\\s*\\)?\\s*(?:${TIMES})?\\s*:?$`, "i");
// "[Verse 1: Some Singer]", "[Chorus] x2", and any other name in square brackets
const BRACKETS = new RegExp(`^\\[([^\\]]{1,60})\\]\\s*(?:${TIMES})?\\s*:?$`, "i");
const MOST_REPEATS = 8;

type Heading = { label: string; times: number };

export function readHeading(line: string): Heading | null {
  const bracketed = BRACKETS.exec(line);
  const inside = bracketed ? bracketed[1].split(/[:–—]| - /)[0].trim() : line;
  const plain = PLAIN.exec(inside);
  if (!plain && !bracketed) return null;
  const times = Number(bracketed?.[2] ?? bracketed?.[3] ?? plain?.[3] ?? plain?.[4] ?? 1);
  let label = inside;
  if (plain) {
    const word = plain[1].toLowerCase();
    label = KINDS.find(([pattern]) => pattern.test(word))?.[1] ?? inside;
    if (plain[2]) label += ` ${Number(plain[2])}`;
  }
  return label ? { label, times: Math.min(Math.max(times, 1), MOST_REPEATS) } : null;
}

const clean = (text: string) =>
  text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[\u00a0\t ]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** Reads pasted words into parts. A repeated part is kept once and sung again in `order`. */
export function parseSong(input: string): ParsedSong {
  const text = clean(input);
  const sections: ParsedSong["sections"] = [];
  const order: number[] = [];
  if (!text) return { sections, order };

  const add = (label: string, body: string, times: number) => {
    let index = sections.findIndex((s) => s.label === label && (!body || s.text === body));
    if (index < 0) {
      // A heading with no words repeats an earlier part. If there is none, skip it.
      if (!body) return;
      let name = label;
      for (let n = 2; sections.some((s) => s.label === name); n++) {
        name = `${label.replace(/ \d+$/, "")} ${n}`;
      }
      // A heading used twice: the words may still be ones already kept under "Verse 2".
      const base = label.replace(/ \d+$/, "");
      const same =
        name === label
          ? -1
          : sections.findIndex((s) => s.text === body && s.label.replace(/ \d+$/, "") === base);
      index = same >= 0 ? same : sections.push({ label: name, text: body }) - 1;
    }
    for (let i = 0; i < times; i++) order.push(index);
  };

  const lines = text.split("\n");
  if (lines.some((line) => readHeading(line))) {
    let part: Heading = { label: "Verse", times: 1 };
    let started = false;
    let body: string[] = [];
    const finish = () => {
      const words = body.join("\n").trim();
      if (started || words) add(part.label, words, part.times);
      body = [];
    };
    for (const line of lines) {
      const heading = readHeading(line);
      if (!heading) {
        body.push(line);
        continue;
      }
      finish();
      part = heading;
      started = true;
    }
    finish();
    return { sections, order };
  }

  // No headings: words that come back are the chorus, and the rest are verses.
  const blocks = text.split("\n\n");
  let verse = 0;
  let chorus = 0;
  for (const block of blocks) {
    const known = sections.findIndex((s) => s.text === block);
    if (known >= 0) order.push(known);
    else if (blocks.filter((other) => other === block).length > 1) {
      chorus += 1;
      add(chorus > 1 ? `Chorus ${chorus}` : "Chorus", block, 1);
    } else {
      verse += 1;
      add(`Verse ${verse}`, block, 1);
    }
  }
  return { sections, order };
}

/**
 * Splits one part into slides of at most `most` lines (0 = no limit), keeping them even.
 * An empty line always starts a new slide.
 */
export function toSlides(text: string, most = 0): string[] {
  return text.split(/\n{2,}/).flatMap((block) => {
    if (!most) return [block];
    const lines = block.split("\n");
    const size = Math.ceil(lines.length / Math.ceil(lines.length / most));
    const slides: string[] = [];
    for (let i = 0; i < lines.length; i += size) slides.push(lines.slice(i, i + size).join("\n"));
    return slides;
  });
}
