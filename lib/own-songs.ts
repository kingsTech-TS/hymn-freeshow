import type { Hymn } from "./hymns";

/** A song the visitor typed or pasted. It is kept in their browser only. */
export type OwnSong = Hymn & { own: NonNullable<Hymn["own"]> };

// The hymn board tells songs apart by number, so own songs count down from -1.
export const nextNumber = (songs: OwnSong[]) => Math.min(0, ...songs.map((s) => s.number)) - 1;

const isOwnSong = (song: OwnSong | null) =>
  Number.isInteger(song?.number) &&
  song!.number < 0 &&
  typeof song!.title === "string" &&
  typeof song!.own?.id === "string" &&
  Array.isArray(song!.sections) &&
  Array.isArray(song!.order);

export function parseSaved(saved: string | null): OwnSong[] {
  try {
    const songs: unknown = JSON.parse(saved ?? "[]");
    return Array.isArray(songs) ? songs.filter(isOwnSong) : [];
  } catch {
    return [];
  }
}

/** What the board's number cards show. */
export const cardText = (number: number) => (number > 0 ? String(number) : "♪");

/** How to speak of a song in a button's name. */
export const songName = (song: Hymn) => (song.own ? song.title : `hymn ${song.number}`);

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
