export const PAGE_SIZE = 20;

export type PageSlot = number | "gap-start" | "gap-end";

export function pageCount(items: number): number {
  return Math.max(1, Math.ceil(items / PAGE_SIZE));
}

/** The page links to show: always the first, the last and those around the current page. */
export function pageSlots(current: number, total: number): PageSlot[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (total <= 7) return range(1, total);
  if (current <= 4) return [...range(1, 5), "gap-end", total];
  if (current >= total - 3) return [1, "gap-start", ...range(total - 4, total)];
  return [1, "gap-start", current - 1, current, current + 1, "gap-end", total];
}

/** `adding` is the "Add another song" page. */
export type View = { query: string; page: number; adding?: boolean };

export function readView(queryString: string): View {
  const params = new URLSearchParams(queryString);
  if (params.get("add") === "song") return { query: "", page: 1, adding: true };
  const page = Number(params.get("page"));
  return { query: params.get("q") ?? "", page: Number.isInteger(page) && page > 0 ? page : 1 };
}

export function viewHref({ query, page, adding }: View): string {
  if (adding) return "/?add=song";
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `/?${text}` : "/";
}
