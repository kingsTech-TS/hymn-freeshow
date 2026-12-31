"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height";
import { fileName, toProject } from "@/lib/freeshow";
import type { Hymn } from "@/lib/hymns";
import { PAGE_SIZE, pageCount, readView, viewHref } from "@/lib/pages";
import { buildIndex, search } from "@/lib/search";
import { Count } from "./count";
import { useFlights } from "./flights";
import { HymnBoard } from "./hymn-board";
import { Pager } from "./pager";
import { PocketBoard } from "./pocket-board";

const STORAGE_KEY = "chosen-hymns";

type Load = { state: "loading" } | { state: "failed" } | { state: "ready"; hymns: Hymn[] };

export function HymnPicker() {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/hymns", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setLoad({ state: "ready", hymns: await response.json() });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoad({ state: "failed" });
      });
    return () => controller.abort();
  }, [attempt]);

  if (load.state === "loading") {
    return (
      <>
        <SearchBand />
        <p role="status" className="px-4 py-16 text-center text-lg">
          Loading the hymns. This can take up to a minute.
        </p>
      </>
    );
  }
  if (load.state === "failed" || load.hymns.length === 0) {
    return (
      <div role="alert" className="px-4 py-16 text-center text-lg">
        <p>
          {load.state === "failed"
            ? "The hymns could not be loaded. The hymn server may be starting or offline."
            : "No hymns are available yet."}
        </p>
        <button
          type="button"
          className="mt-4 min-h-11 rounded bg-accent px-6 font-semibold text-white hover:bg-accent-deep"
          onClick={() => {
            setLoad({ state: "loading" });
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <Picker hymns={load.hymns} />
    </MotionConfig>
  );
}

function savedNumbers(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? [...new Set(saved.filter((n) => Number.isInteger(n)))] : [];
  } catch {
    return [];
  }
}

const format = (number: number) => number.toLocaleString("en-GB");

function nextSunday(): string {
  const date = new Date();
  date.setDate(date.getDate() + ((7 - date.getDay()) % 7));
  return `Sunday ${date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`;
}

function download(name: string, hymns: Hymn[], listSongs: boolean) {
  const project = toProject(name, hymns, { listSongs });
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(project)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName(name);
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function SearchBand({ query, onQuery }: { query?: string; onQuery?: (query: string) => void }) {
  return (
    <div className="on-accent bg-accent px-4 py-5 text-white sm:px-8">
      <div className="mx-auto max-w-6xl items-center gap-5 sm:flex">
        <label htmlFor="search" className="flex-none text-lg font-semibold">
          Find a hymn
        </label>
        <input
          id="search"
          type="search"
          value={query ?? ""}
          disabled={!onQuery}
          autoComplete="off"
          placeholder="Number, title, author or any words"
          onChange={(event) => onQuery?.(event.target.value)}
          className="mt-1 h-14 w-full rounded bg-main px-3 text-lg text-foreground placeholder:text-muted sm:mt-0 sm:px-4 sm:text-xl"
        />
      </div>
    </div>
  );
}

// Rendered only in the browser, after the hymns arrive, so it may read localStorage and the address.
function Picker({ hymns }: { hymns: Hymn[] }) {
  const [numbers, setNumbers] = useState(savedNumbers);
  const [name, setName] = useState(nextSunday);
  const [view, setView] = useState(() => readView(window.location.search));
  const [open, setOpen] = useState<number | null>(null);
  const listTop = useRef<HTMLElement>(null);
  const deskBoard = useRef<HTMLElement>(null);
  const pocketIcon = useRef<HTMLButtonElement>(null);
  const { launch, landed, cards, flying } = useFlights();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(numbers));
    } catch {
      // Private browsing can refuse storage; the board still works until the page closes.
    }
  }, [numbers]);

  // The browser's Back and Forward buttons move between pages of hymns.
  useEffect(() => {
    const onBack = () => setView(readView(window.location.search));
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  const byNumber = useMemo(() => new Map(hymns.map((h) => [h.number, h])), [hymns]);
  const index = useMemo(() => buildIndex(hymns), [hymns]);
  const query = useDeferredValue(view.query);
  const results = useMemo(() => search(index, query), [index, query]);

  const pages = pageCount(results.length);
  const page = Math.min(view.page, pages);
  const first = (page - 1) * PAGE_SIZE;
  const shown = results.slice(first, first + PAGE_SIZE);

  const chosen = numbers.flatMap((n) => byNumber.get(n) ?? []);
  const isChosen = new Set(numbers);
  const total = format(hymns.length);

  const find = (text: string) => {
    const next = { query: text, page: 1 };
    setView(next);
    window.history.replaceState(null, "", viewHref(next));
  };
  const goTo = (target: number) => {
    const next = { query: view.query, page: target };
    setView(next);
    setOpen(null);
    window.history.pushState(null, "", viewHref(next));
    listTop.current?.scrollIntoView();
    listTop.current?.focus({ preventScroll: true });
  };

  const remove = (number: number) => setNumbers((all) => all.filter((n) => n !== number));
  const toggle = (number: number) =>
    setNumbers((all) =>
      all.includes(number) ? all.filter((n) => n !== number) : [...all, number],
    );
  const addFrom = (number: number, button: HTMLElement) => {
    if (isChosen.has(number)) return remove(number);
    // Give the hymn its place on the board first, so its card knows where to land.
    flushSync(() => toggle(number));
    if (pocketIcon.current?.offsetWidth) return launch(number, button, pocketIcon.current, 0.4);
    const list = deskBoard.current?.querySelector("[data-list]");
    if (list) list.scrollTop = list.scrollHeight;
    const place = deskBoard.current?.querySelector<HTMLElement>(`[data-card="${number}"]`);
    launch(number, button, place ?? null, 0.9);
  };
  const move = (from: number, step: -1 | 1) => {
    const order = chosen.map((h) => h.number);
    [order[from], order[from + step]] = [order[from + step], order[from]];
    setNumbers(order);
  };

  const board = {
    hymns,
    chosen,
    name,
    onName: setName,
    onAdd: toggle,
    onMove: move,
    onRemove: remove,
    onClear: () => setNumbers([]),
    onDownload: () => download(name.trim() || "Hymns", chosen, true),
  };

  return (
    <>
      <SearchBand query={view.query} onQuery={find} />
      <div className="px-4 pt-4 pb-10 sm:px-8 sm:pt-6">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
          <section
            ref={listTop}
            tabIndex={-1}
            aria-label="Hymns"
            className="min-w-0 scroll-mt-4 focus:outline-none"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-6">
              <p role="status" className="text-muted">
                {results.length > 0 && `${format(first + 1)} to ${format(first + shown.length)} of `}
                <Count value={results.length} /> {results.length === 1 ? "hymn" : "hymns"}
              </p>
              <button
                type="button"
                className="min-h-11 font-semibold underline decoration-accent decoration-2 underline-offset-4"
                onClick={() => download("Sacred Songs and Solos", hymns, false)}
              >
                Download all {total}
              </button>
            </div>

            {results.length === 0 ? (
              <p className="border-t border-line py-10 text-lg">
                No hymn matches “{query.trim()}”. Try fewer words. Some hymns in the book are not
                here because their copyright is not settled.
              </p>
            ) : (
              <motion.ul
                key={page}
                initial="hidden"
                animate="shown"
                transition={{ staggerChildren: 0.018 }}
                className="border-t border-line"
              >
                {shown.map((hymn) => (
                  <HymnRow
                    key={hymn.number}
                    hymn={hymn}
                    chosen={isChosen.has(hymn.number)}
                    open={open === hymn.number}
                    onToggle={(button) => addFrom(hymn.number, button)}
                    onOpen={() => setOpen(open === hymn.number ? null : hymn.number)}
                  />
                ))}
              </motion.ul>
            )}
            <Pager
              page={page}
              pages={pages}
              hrefFor={(target) => viewHref({ query: view.query, page: target })}
              onPage={goTo}
            />
          </section>

          <HymnBoard
            {...board}
            ref={deskBoard}
            flying={flying}
            className="hidden lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100dvh-3rem)]"
          />
        </div>
      </div>

      <PocketBoard
        icon={pocketIcon}
        numbers={chosen.map((hymn) => hymn.number)}
        flying={flying}
        landed={landed}
      >
        <HymnBoard {...board} className="flex" />
      </PocketBoard>
      {cards}
    </>
  );
}

const rowMotion = { hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0 } };

type RowProps = {
  hymn: Hymn;
  chosen: boolean;
  open: boolean;
  onToggle: (button: HTMLElement) => void;
  onOpen: () => void;
};

function HymnRow({ hymn, chosen, open, onToggle, onOpen }: RowProps) {
  const wordsId = `words-${hymn.number}`;
  return (
    <motion.li variants={rowMotion} className="border-b border-line">
      <div className="flex items-center gap-3 py-1.5">
        <button
          type="button"
          onClick={onOpen}
          aria-expanded={open}
          aria-controls={wordsId}
          className="group flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded text-left"
        >
          <span className="w-11 flex-none text-right font-display text-xl font-semibold tabular-nums sm:w-14">
            {hymn.number}
          </span>
          <span className="min-w-0">
            <span className="block text-lg leading-snug decoration-accent decoration-2 underline-offset-4 group-hover:underline">
              {hymn.title}
            </span>
            {hymn.author && <span className="block text-base text-muted">{hymn.author}</span>}
          </span>
        </button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.93 }}
          onClick={(event) => onToggle(event.currentTarget)}
          aria-pressed={chosen}
          aria-label={`Add hymn ${hymn.number} to the board`}
          className={`min-h-11 w-20 flex-none rounded border-2 font-semibold transition-colors sm:w-24 ${
            chosen
              ? "border-accent bg-accent text-white"
              : "border-secondary hover:bg-secondary hover:text-white"
          }`}
        >
          {chosen ? "Added" : "Add"}
        </motion.button>
      </div>
      <Unfold id={wordsId} open={open}>
        <div className="space-y-4 pt-1 pb-6 pl-14 sm:pl-[68px]">
          {hymn.sections.map((section, i) => (
            <div key={i}>
              <h3 className="font-semibold text-muted">{section.label}</h3>
              <p className="whitespace-pre-line">{section.text}</p>
            </div>
          ))}
        </div>
      </Unfold>
    </motion.li>
  );
}

function Unfold({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <AutoHeight
          id={id}
          initial={{ height: 0, opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={still ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 34 }}
        >
          {children}
        </AutoHeight>
      )}
    </AnimatePresence>
  );
}
