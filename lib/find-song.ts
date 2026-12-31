import { API_URL } from "./fetch-hymns";

export type SongLink = { title: string; url: string; site: string };

const DAY = 86_400_000;
const MOST_KEPT = 300;
const kept = new Map<string, { links: SongLink[]; until: number }>();

/**
 * Links to pages about a song, or the HTTP status when the API cannot say.
 * Good answers are remembered for a day, because each search costs credits.
 */
export async function findSong(title: string, artist: string): Promise<SongLink[] | number> {
  const key = `${title}\n${artist}`.toLowerCase();
  const known = kept.get(key);
  if (known && known.until > Date.now()) return known.links;

  const response = await fetch(
    `${API_URL}/api/v1/songs/search?${new URLSearchParams({ title, artist })}`,
    { signal: AbortSignal.timeout(55_000), cache: "no-store" },
  );
  if (!response.ok) return response.status;
  const links: SongLink[] = (await response.json()).data;
  if (kept.size >= MOST_KEPT) kept.delete(kept.keys().next().value!);
  kept.set(key, { links, until: Date.now() + DAY });
  return links;
}
