import { cacheLife } from "next/cache";
import { parseFeed, type Hymn } from "./hymns";

export const API_URL = (process.env.HYMN_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const API_KEY = process.env.HYMN_API_KEY;

/** Every hymn whose words may be shared. A failed request throws and is not cached. */
export async function fetchHymns(): Promise<Hymn[]> {
  "use cache";
  cacheLife("hours");
  const response = await fetch(`${API_URL}/services`, {
    headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {},
    // A sleeping server can need most of a minute to wake up.
    signal: AbortSignal.timeout(55_000),
  });
  if (!response.ok) throw new Error(`The hymn API answered HTTP ${response.status}`);
  return parseFeed(await response.json());
}
