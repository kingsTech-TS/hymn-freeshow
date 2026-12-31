import type { Hymn } from "./hymns";

/** Lower case, without accents or punctuation, so "Oh, come!" finds "oh come". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’‘]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type Indexed = { hymn: Hymn; title: string; author: string; words: string };

export function buildIndex(hymns: Hymn[]): Indexed[] {
  return hymns.map((hymn) => ({
    hymn,
    title: normalize(hymn.title),
    author: normalize(hymn.author ?? ""),
    words: normalize(hymn.sections.map((s) => s.text).join("\n")),
  }));
}

/** Numbers match hymn numbers; words match the title, then the author, then the lyrics. */
export function search(index: Indexed[], input: string): Hymn[] {
  const query = normalize(input);
  if (!query) return index.map((entry) => entry.hymn);

  if (/^[\d ]+$/.test(query)) {
    const wanted = query.split(" ");
    const exact = wanted.flatMap((n) =>
      index.filter((entry) => entry.hymn.number === Number(n)),
    );
    const starting =
      wanted.length === 1
        ? index.filter(
            (entry) =>
              String(entry.hymn.number).startsWith(wanted[0]) &&
              entry.hymn.number !== Number(wanted[0]),
          )
        : [];
    return [...new Set([...exact, ...starting].map((entry) => entry.hymn))];
  }

  const terms = query.split(" ");
  const rank = (entry: Indexed): number => {
    if (entry.title.startsWith(query)) return 0;
    if (entry.title.includes(query)) return 1;
    if (entry.author.includes(query)) return 2;
    if (entry.words.includes(query)) return 3;
    const all = `${entry.title} ${entry.author} ${entry.words}`;
    return terms.every((term) => all.includes(term)) ? 4 : -1;
  };
  return index
    .map((entry) => ({ entry, rank: rank(entry) }))
    .filter((result) => result.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.entry.hymn.number - b.entry.hymn.number)
    .map((result) => result.entry.hymn);
}
