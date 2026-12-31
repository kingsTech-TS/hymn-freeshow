"use client";

import type { MouseEvent, ReactNode } from "react";
import {
  Highlight,
  HighlightItem,
} from "@/components/animate-ui/primitives/effects/highlight";
import { pageSlots } from "@/lib/pages";

type Props = {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
  onPage: (page: number) => void;
};

// Highlight marks its items as selected tabs. These are links, so leave that attribute out.
const notATab = { "aria-selected": null as unknown as undefined };

const step =
  "flex min-h-11 items-center rounded border-2 border-secondary px-4 font-semibold";

export function Pager({ page, pages, hrefFor, onPage }: Props) {
  if (pages < 2) return null;

  const linkTo = (target: number) => ({
    href: hrefFor(target),
    onClick: (event: MouseEvent) => {
      // Let the browser open new tabs and windows itself.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onPage(target);
    },
  });
  const stepLink = (target: number, label: ReactNode, rel: string) =>
    target < 1 || target > pages ? (
      <span aria-hidden="true" className={`${step} opacity-35`}>
        {label}
      </span>
    ) : (
      <a {...linkTo(target)} rel={rel} className={`${step} hover:bg-secondary hover:text-white`}>
        {label}
      </a>
    );

  return (
    <nav aria-label="Pages of hymns" className="mt-6 flex items-center justify-between gap-2">
      {stepLink(page - 1, "Previous", "prev")}
      <p className="sm:hidden">
        Page {page} of {pages}
      </p>
      <Highlight
        controlledItems
        value={String(page)}
        click={false}
        exitDelay={0}
        className="inset-0 rounded bg-accent"
      >
        <ul className="hidden items-center gap-1 sm:flex">
          {pageSlots(page, pages).map((slot) => (
            <li key={slot}>
              {typeof slot === "number" ? (
                <HighlightItem value={String(slot)} {...notATab}>
                  <a
                    {...linkTo(slot)}
                    {...notATab}
                    aria-label={`Page ${slot}`}
                    aria-current={slot === page ? "page" : undefined}
                    className={`grid h-11 min-w-11 place-items-center rounded px-2 font-semibold tabular-nums ${
                      slot === page ? "text-white" : "hover:underline"
                    }`}
                  >
                    {slot}
                  </a>
                </HighlightItem>
              ) : (
                <span className="grid h-11 w-6 place-items-center text-muted" aria-hidden="true">
                  …
                </span>
              )}
            </li>
          ))}
        </ul>
      </Highlight>
      {stepLink(page + 1, "Next", "next")}
    </nav>
  );
}
