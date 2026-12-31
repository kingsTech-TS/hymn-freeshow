"use client";

import { useEffect, useState } from "react";

type Entry = { id: string; title: string };

/** The guide's contents list. It marks the section being read. */
export function Contents({ entries }: { entries: Entry[] }) {
  const [current, setCurrent] = useState(entries[0].id);

  useEffect(() => {
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      const passed = entries.filter(
        ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 140,
      );
      setCurrent((atEnd ? entries.at(-1) : (passed.at(-1) ?? entries[0]))!.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [entries]);

  return (
    <ul className="border-l-2 border-line">
      {entries.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "location" : undefined}
            className={`-ml-0.5 flex min-h-11 items-center border-l-2 pl-4 transition-colors ${
              current === id
                ? "border-accent font-semibold"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
}
