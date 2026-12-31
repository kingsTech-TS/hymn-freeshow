"use client";

import { type FormEvent, type ReactNode, useMemo, useRef, useState } from "react";
import type { SongLink } from "@/lib/find-song";
import { newId, nextNumber, type OwnSong } from "@/lib/own-songs";
import { parseSong, toSlides } from "@/lib/song-text";

type Props = {
  songs: OwnSong[];
  isChosen: (number: number) => boolean;
  /** Keeps a new or changed song. A new one goes on the board, flying from the button. */
  onSave: (song: OwnSong, button: HTMLElement) => void;
  onToggle: (number: number, button: HTMLElement) => void;
  onDelete: (number: number) => void;
};

type Found =
  | { state: "idle" | "searching" }
  | { state: "failed"; message: string }
  | { state: "done"; links: SongLink[] };

const EMPTY = { title: "", artist: "", words: "", most: 4, copyright: "", ccli: "" };

const FAILURES: Record<string, string> = {
  off: "The song search is not switched on yet.",
  slow: "That was a lot of searches. Wait a minute, then try again.",
  "used-up": "Today’s searches are used up. They start again tomorrow.",
};

const input = "mt-1 w-full rounded border-2 border-secondary bg-main px-3 text-lg text-foreground placeholder:text-muted";
const plainButton =
  "min-h-11 rounded border-2 border-secondary px-4 font-semibold hover:bg-secondary hover:text-white";

export function SongMaker({ songs, isChosen, onSave, onToggle, onDelete }: Props) {
  const [draft, setDraft] = useState(EMPTY);
  const [editing, setEditing] = useState<OwnSong | null>(null);
  const [found, setFound] = useState<Found>({ state: "idle" });
  const top = useRef<HTMLHeadingElement>(null);
  const searches = useRef(0);

  const parsed = useMemo(() => parseSong(draft.words), [draft.words]);
  const slides = parsed.order.flatMap((index) =>
    toSlides(parsed.sections[index].text, draft.most).map((text, part) => ({
      label: part === 0 ? parsed.sections[index].label : "",
      text,
    })),
  );
  const change = (part: Partial<typeof EMPTY>) => setDraft((old) => ({ ...old, ...part }));

  const search = async () => {
    const mine = ++searches.current;
    setFound({ state: "searching" });
    let next: Found;
    try {
      const about = new URLSearchParams({ title: draft.title.trim(), artist: draft.artist.trim() });
      const response = await fetch(`/api/songs?${about}`);
      const body = await response.json();
      next = response.ok
        ? { state: "done", links: body }
        : { state: "failed", message: FAILURES[body.error] ?? "The search did not answer." };
    } catch {
      next = { state: "failed", message: "The search did not answer." };
    }
    if (mine === searches.current) setFound(next);
  };

  const reset = () => {
    searches.current++;
    setDraft(EMPTY);
    setEditing(null);
    setFound({ state: "idle" });
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter ?? event.currentTarget;
    if (!draft.title.trim() || slides.length === 0) return;
    onSave(
      {
        number: editing?.number ?? nextNumber(songs),
        title: draft.title.trim(),
        author: draft.artist.trim() || null,
        ...parsed,
        own: {
          id: editing?.own.id ?? newId(),
          words: draft.words,
          most: draft.most,
          copyright: draft.copyright.trim(),
          ccli: draft.ccli.trim(),
        },
      },
      button,
    );
    reset();
  };

  const edit = (song: OwnSong) => {
    reset();
    setEditing(song);
    const { words, most, copyright, ccli } = song.own;
    setDraft({ title: song.title, artist: song.author ?? "", words, most, copyright, ccli });
    top.current?.scrollIntoView({ block: "center" });
    top.current?.focus({ preventScroll: true });
  };

  const webSearch = `https://www.google.com/search?${new URLSearchParams({
    q: `${draft.title} ${draft.artist} lyrics`.replace(/\s+/g, " ").trim(),
  })}`;

  return (
    <>
      <h2 ref={top} tabIndex={-1} className="mt-5 font-display text-2xl font-semibold focus:outline-none">
        {editing ? `Change “${editing.title}”` : "Add another song"}
      </h2>
      <p className="mt-1 max-w-2xl text-muted">
        For songs that are not in the hymn book. Find where the words are published, paste them
        here, and the song joins your hymns in the same FreeShow file.
      </p>

      <form onSubmit={save}>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Song title">
            <input
              required
              maxLength={120}
              value={draft.title}
              onChange={(event) => change({ title: event.target.value })}
              className={`${input} h-12`}
            />
          </Field>
          <Field label="Artist or writer">
            <input
              maxLength={120}
              value={draft.artist}
              onChange={(event) => change({ artist: event.target.value })}
              className={`${input} h-12`}
            />
          </Field>
        </div>
        <button
          type="button"
          disabled={!draft.title.trim() || found.state === "searching"}
          onClick={search}
          className={`${plainButton} mt-4 disabled:opacity-45`}
        >
          {found.state === "searching" ? "Searching…" : "Find the words online"}
        </button>

        <div role="status">
          {found.state === "failed" && (
            <p className="mt-4">
              {found.message} You can{" "}
              <WebLink href={webSearch}>search Google instead</WebLink>.
            </p>
          )}
          {found.state === "done" && (
            <div className="mt-4">
              <p className="font-semibold">
                {found.links.length > 0
                  ? "Open a page, copy the words, then come back and paste them below."
                  : "Nothing was found. Check the spelling, or add the artist."}
              </p>
              <ul className="mt-2 border-t border-line">
                {found.links.map((link) => (
                  <li key={link.url} className="border-b border-line py-2">
                    <WebLink href={link.url}>{link.title}</WebLink>
                    <span className="block text-base text-muted">{link.site}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3">
                <WebLink href={webSearch}>Search Google instead</WebLink>
              </p>
            </div>
          )}
        </div>

        <div className="mt-6">
          <Field label="Words">
            <textarea
              required
              rows={12}
              maxLength={20_000}
              value={draft.words}
              onChange={(event) => change({ words: event.target.value })}
              placeholder={"Verse 1\nPaste the words here\n\nChorus\nLeave an empty line between parts"}
              className={`${input} py-2 leading-normal`}
            />
          </Field>
          <p className="mt-1 text-muted">
            Use only words you have permission to project. Most modern songs need a church licence,
            such as CCLI. The words stay in this browser and are not sent to us.
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Most lines on a slide">
            <select
              value={draft.most}
              onChange={(event) => change({ most: Number(event.target.value) })}
              className={`${input} h-12`}
            >
              {[2, 3, 4, 6, 8].map((lines) => (
                <option key={lines} value={lines}>
                  {lines} lines
                </option>
              ))}
              <option value={0}>Whole part</option>
            </select>
          </Field>
          <Field label="Copyright (optional)">
            <input
              maxLength={200}
              value={draft.copyright}
              onChange={(event) => change({ copyright: event.target.value })}
              className={`${input} h-12`}
            />
          </Field>
          <Field label="CCLI number (optional)">
            <input
              maxLength={20}
              inputMode="numeric"
              value={draft.ccli}
              onChange={(event) => change({ ccli: event.target.value })}
              className={`${input} h-12`}
            />
          </Field>
        </div>

        {slides.length > 0 && (
          <section aria-label="Preview" className="mt-6">
            <h3 className="font-semibold">
              {slides.length === 1 ? "1 slide" : `${slides.length} slides`}, in the order you will
              sing
            </h3>
            <ol className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slides.map((slide, i) => (
                <li key={i} className="board-screen flex min-h-28 flex-col rounded text-white">
                  <span className="min-h-7 px-2 pt-1 text-sm text-white/75">{slide.label}</span>
                  <span className="grid flex-1 place-items-center px-2 pb-6 text-center text-sm leading-snug wrap-anywhere whitespace-pre-line">
                    {slide.text}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button className="min-h-12 rounded bg-accent px-6 text-lg font-semibold text-white hover:bg-accent-deep">
            {editing ? "Save changes" : "Put it on the board"}
          </button>
          {editing && (
            <button type="button" onClick={reset} className={plainButton}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {songs.length > 0 && (
        <section aria-labelledby="own-songs" className="mt-10">
          <h3 id="own-songs" className="font-display text-xl font-semibold">
            Your songs
          </h3>
          <p className="text-muted">Kept in this browser on this device.</p>
          <ul className="mt-2 border-t border-line">
            {songs.map((song) => {
              const chosen = isChosen(song.number);
              return (
                <li
                  key={song.number}
                  className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line py-2"
                >
                  <span className="min-w-40 flex-1">
                    <span className="block text-lg leading-snug">{song.title}</span>
                    {song.author && (
                      <span className="block text-base text-muted">{song.author}</span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => edit(song)}
                    aria-label={`Change ${song.title}`}
                    className="min-h-11 px-3 underline underline-offset-4"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm(`Delete “${song.title}” from this browser?`)) return;
                      if (editing?.number === song.number) reset();
                      onDelete(song.number);
                    }}
                    aria-label={`Delete ${song.title}`}
                    className="min-h-11 px-3 underline underline-offset-4"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    aria-pressed={chosen}
                    aria-label={`Add ${song.title} to the board`}
                    onClick={(event) => onToggle(song.number, event.currentTarget)}
                    className={`min-h-11 w-20 flex-none rounded border-2 font-semibold transition-colors sm:w-24 ${
                      chosen
                        ? "border-accent bg-accent text-white"
                        : "border-secondary hover:bg-secondary hover:text-white"
                    }`}
                  >
                    {chosen ? "Added" : "Add"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      {children}
    </label>
  );
}

function WebLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="underline decoration-accent decoration-2 underline-offset-4"
    >
      {children}
      <span className="sr-only"> (opens a new tab)</span>
    </a>
  );
}
