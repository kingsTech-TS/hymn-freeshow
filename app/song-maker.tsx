"use client";

import { type FormEvent, type ReactNode, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { SongLink } from "@/lib/find-song";
import { backgroundOf, isPlain, type Look, textColor } from "@/lib/look";
import { newId, nextNumber, type OwnSong } from "@/lib/own-songs";
import {
  addPart,
  editSlide,
  movePart,
  removeSlide,
  renamePart,
  repeatPart,
  slidesOf,
  type SongSlide,
  writeSong,
} from "@/lib/slide-edits";
import { type ParsedSong, parseSong } from "@/lib/song-text";
import type { ShownBackdrop } from "./look-dialog";
import { cssFont } from "./look-fonts";
import { SlideEditor } from "./slide-editor";

type Props = {
  songs: OwnSong[];
  look: Look;
  backdrop: ShownBackdrop | null;
  onDesign: () => void;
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

/** The slide being changed, with what is typed so far. `slide` is null for a new one. */
type OpenSlide = { slide: SongSlide | null; name: string; text: string };

const isSame = (a: SongSlide, b: SongSlide) => a.at === b.at && a.part === b.part;

const EMPTY = { title: "", artist: "", words: "", most: 4, copyright: "", ccli: "" };

const FAILURES: Record<string, string> = {
  off: "The song search is not switched on yet.",
  slow: "That was a lot of searches. Wait a minute, then try again.",
  "used-up": "Today’s searches are used up. They start again tomorrow.",
};

const input = "mt-1 w-full rounded border-2 border-secondary bg-main px-3 text-lg text-foreground placeholder:text-muted";
const plainButton =
  "min-h-11 rounded border-2 border-secondary px-4 font-semibold hover:bg-secondary hover:text-white";

export function SongMaker({ songs, look, backdrop, onDesign, isChosen, onSave, onToggle, onDelete }: Props) {
  const [draft, setDraft] = useState(EMPTY);
  const [editing, setEditing] = useState<OwnSong | null>(null);
  const [found, setFound] = useState<Found>({ state: "idle" });
  const [open, setOpen] = useState<OpenSlide | null>(null);
  /** The words before each slide change, for Undo. */
  const [past, setPast] = useState<string[]>([]);
  const preview = useRef<HTMLElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const searches = useRef(0);

  const parsed = useMemo(() => parseSong(draft.words), [draft.words]);
  const slides = useMemo(() => slidesOf(parsed, draft.most), [parsed, draft.most]);
  const change = (part: Partial<typeof EMPTY>) => setDraft((old) => ({ ...old, ...part }));

  /** Writes a changed song into the words box and returns it as it reads there. */
  const write = (song: ParsedSong): ParsedSong => {
    const words = writeSong(song);
    if (song === parsed || words === draft.words) return parsed;
    setPast((old) => [...old, draft.words]);
    change({ words });
    return parseSong(words);
  };

  /** The song with what is typed in the open slide. */
  const typed = (): ParsedSong => {
    if (!open) return parsed;
    if (!open.slide) return addPart(parsed, open.name, open.text);
    return editSlide(renamePart(parsed, open.slide.index, open.name), draft.most, open.slide, open.text);
  };

  /** Keeps what is typed in the open slide, if one is open, and closes it. */
  const commit = (): ParsedSong => {
    const song = write(typed());
    setOpen(null);
    return song;
  };

  const show = (slide: SongSlide | undefined) =>
    setOpen(slide ? { slide, name: slide.label, text: slide.text } : null);

  /** Closes the editor and puts the keyboard back on a slide, or on "Add a slide". */
  const closeOn = (at: number | undefined, part: number, close: () => void) => {
    flushSync(close);
    const find = (id: string) => preview.current?.querySelector<HTMLElement>(`[data-slide="${id}"]`);
    (find(`${at}-${part}`) ?? find(`${at}-0`) ?? find("new"))?.focus();
  };

  const openSlide = (slide: SongSlide) => {
    // Closing another slide can add or remove slides before this one.
    const song = commit();
    const was = open?.slide;
    let { at, part } = slide;
    if (was && song !== parsed) {
      const count = (all: SongSlide[], place: number) => all.filter((s) => s.at === place).length;
      const gone = song.order.length < parsed.order.length;
      if (gone && at > was.at) at--;
      else if (slide.index === was.index && part > was.part) {
        part += count(slidesOf(song, draft.most), at) - count(slides, at);
      }
    }
    show(slidesOf(song, draft.most).find((s) => s.at === at && s.part === part));
  };

  const done = () => {
    const last = parsed.order.length;
    closeOn(open?.slide?.at ?? last, open?.slide?.part ?? 0, commit);
  };

  const cancel = () => closeOn(open?.slide?.at, open?.slide?.part ?? 0, () => setOpen(null));

  const move = (step: -1 | 1, button: HTMLElement) => {
    if (!open?.slide) return;
    if (!open.text.trim()) return done();
    const { at, part } = open.slide;
    const song = write(movePart(typed(), at, step));
    flushSync(() =>
      show(slidesOf(song, draft.most).find((s) => s.at === at + step && s.part === part)),
    );
    // Moving the editor on the page drops the keyboard focus.
    if (button.matches(":disabled")) button.parentElement?.querySelector<HTMLElement>(":enabled")?.focus();
    else button.focus();
  };

  const repeat = () => {
    if (!open?.slide) return;
    if (!open.text.trim()) return done();
    const { at } = open.slide;
    closeOn(parsed.order.length, 0, () => {
      write(repeatPart(typed(), at));
      setOpen(null);
    });
  };

  const remove = () => {
    if (!open?.slide) return;
    const { slide } = open;
    closeOn(slide.at, slide.part, () => {
      write(removeSlide(parsed, draft.most, slide));
      setOpen(null);
    });
  };

  const undo = () => {
    setOpen(null);
    change({ words: past[past.length - 1] });
    setPast(past.slice(0, -1));
  };

  const shade = `rgb(0 0 0 / ${look.dim / 100})`;
  const design =
    isPlain(look) && !backdrop
      ? undefined
      : {
          background:
            backdrop?.type === "image"
              ? `linear-gradient(${shade}, ${shade}), url(${backdrop.url}) center / cover`
              : backgroundOf(look),
          color: textColor(look),
          fontFamily: cssFont(look.font),
          fontWeight: look.bold ? "bold" : undefined,
        };

  const type = (part: { name?: string; text?: string }) =>
    setOpen((old) => old && { ...old, ...part });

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
    setOpen(null);
    setPast([]);
    setEditing(null);
    setFound({ state: "idle" });
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter ?? event.currentTarget;
    // A slide left open is saved too.
    const words = writeSong(typed());
    const song = open ? parseSong(words) : parsed;
    if (!draft.title.trim() || song.order.length === 0) return;
    onSave(
      {
        number: editing?.number ?? nextNumber(songs),
        title: draft.title.trim(),
        author: draft.artist.trim() || null,
        ...song,
        own: {
          id: editing?.own.id ?? newId(),
          words: open ? words : draft.words,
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
              onFocus={commit}
              onChange={(event) => {
                setPast([]);
                change({ words: event.target.value });
              }}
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
              onChange={(event) => {
                commit();
                change({ most: Number(event.target.value) });
              }}
              className={`${input} h-12`}
            >
              {[2, 3, 4, 6, 8].map((lines) => (
                <option key={lines} value={lines}>
                  {lines} lines
                </option>
              ))}
              <option value={0}>No limit</option>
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

        {(slides.length > 0 || past.length > 0 || open) && (
          <section ref={preview} aria-label="Preview" className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div>
                <h3 className="font-semibold">
                  {slides.length === 1 ? "1 slide" : `${slides.length} slides`}, in the order you
                  will sing
                </h3>
                <p className="text-muted">Choose a slide to edit it.</p>
              </div>
              <div className="flex gap-2">
                {past.length > 0 && (
                  <button type="button" onClick={undo} className={plainButton}>
                    Undo
                  </button>
                )}
                <button type="button" onClick={onDesign} className={plainButton}>
                  Slide design
                </button>
              </div>
            </div>
            <ol className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slides.map((slide, i) =>
                open?.slide && isSame(open.slide, slide) ? (
                  <li key="open" className="col-span-full">
                    <SlideEditor
                      name={open.name}
                      text={open.text}
                      onChange={type}
                      onDone={done}
                      onCancel={cancel}
                      slide={{
                        times: parsed.order.filter((index) => index === slide.index).length,
                        isFirst: slide.at === 0,
                        isLast: slide.at === parsed.order.length - 1,
                        onMove: move,
                        onRepeat: repeat,
                        onRemove: remove,
                      }}
                    />
                  </li>
                ) : (
                  <li key={i}>
                    <button
                      type="button"
                      data-slide={`${slide.at}-${slide.part}`}
                      aria-label={`Edit slide ${i + 1}, ${slide.label}`}
                      onClick={() => openSlide(slide)}
                      style={design}
                      className="board-screen flex h-full min-h-28 w-full flex-col rounded text-white hover:outline-3 hover:outline-accent"
                    >
                      <span className="flex min-h-7 w-full justify-between gap-2 px-2 pt-1 text-left text-sm opacity-75">
                        <span className="wrap-anywhere">{slide.part === 0 && slide.label}</span>
                        <span className="underline underline-offset-2">Edit</span>
                      </span>
                      <span style={{ textAlign: look.align }}
                        className="grid w-full flex-1 items-center px-2 pb-6 text-sm leading-snug wrap-anywhere whitespace-pre-line">
                        {slide.text}
                      </span>
                    </button>
                  </li>
                ),
              )}
              {open && !open.slide && (
                <li key="open" className="col-span-full">
                  <SlideEditor
                    name={open.name}
                    text={open.text}
                    onChange={type}
                    onDone={done}
                    onCancel={cancel}
                  />
                </li>
              )}
            </ol>
            {(!open || open.slide) && (
              <button
                type="button"
                data-slide="new"
                onClick={() => {
                  commit();
                  setOpen({ slide: null, name: "Verse", text: "" });
                }}
                className={`${plainButton} mt-3`}
              >
                Add a slide
              </button>
            )}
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
