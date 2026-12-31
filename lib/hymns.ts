/** One hymn as the page uses it. `order` holds indexes into `sections`. */
export type Hymn = {
  number: number;
  title: string;
  author: string | null;
  sections: { label: string; text: string }[];
  order: number[];
  /** Only for a song the visitor added: its number is then below zero. */
  own?: {
    id: string;
    /** The words as they were pasted, for changing them later. */
    words: string;
    /** Most lines on a slide; 0 = no limit. */
    most: number;
    copyright: string;
    ccli: string;
  };
};

type FeedItem = { id: string; title: string; artist?: string; lyrics?: string };
type Feed = { services: { items: FeedItem[] }[] };

/**
 * The API's FreeShow feed writes each hymn as "[Verse 1]\n…\n\n[Chorus]\n…",
 * repeating the chorus wherever it is sung. Keep each section once and
 * remember the order, so that a repeated chorus stays a single slide group.
 */
export function parseItem(item: FeedItem): Hymn | null {
  const number = Number(/^sss-(\d+)$/.exec(item.id)?.[1]);
  if (!number || !item.lyrics) return null;

  const sections: Hymn["sections"] = [];
  const order: number[] = [];
  for (const block of item.lyrics.split("\n\n")) {
    const [heading, ...lines] = block.split("\n");
    const label = heading.replace(/^\[|\]$/g, "");
    const text = lines.join("\n");
    let index = sections.findIndex((s) => s.label === label && s.text === text);
    if (index < 0) index = sections.push({ label, text }) - 1;
    order.push(index);
  }
  return {
    number,
    title: item.title.replace(/^\d+ - /, ""),
    author: item.artist ?? null,
    sections,
    order,
  };
}

export function parseFeed(feed: Feed): Hymn[] {
  return feed.services
    .flatMap((service) => service.items)
    .map(parseItem)
    .filter((hymn) => hymn !== null)
    .sort((a, b) => a.number - b.number);
}
