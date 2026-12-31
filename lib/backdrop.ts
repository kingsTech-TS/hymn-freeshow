/*
 * The picture or video behind the slides. It stays in this browser, in IndexedDB because
 * localStorage is too small for it, and travels inside the downloaded file.
 */

export type Backdrop = {
  /** Names the file inside the download. New for each file, or FreeShow would keep the old one. */
  path: string;
  type: "image" | "video";
  /** What the visitor calls it. */
  name: string;
  file: Blob;
};

const MOST_MB = 200;

// Formats that both browsers and FreeShow can show.
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};
export const ACCEPT = Object.keys(EXTENSIONS).join(",");

/** The chosen file as a background, or why it cannot be one. */
export function toBackdrop(file: File): Backdrop | string {
  const extension = EXTENSIONS[file.type];
  if (!extension) return "Choose a JPG, PNG, WebP or GIF picture, or an MP4 or WebM video.";
  if (file.size > MOST_MB * 1024 * 1024) return `Choose a file smaller than ${MOST_MB} MB.`;
  return {
    path: `hymn-freeshow/background-${file.size}-${file.lastModified}.${extension}`,
    type: file.type.startsWith("video/") ? "video" : "image",
    name: file.name,
    file,
  };
}

const STORE = "backdrop";

function inStore<T>(
  mode: IDBTransactionMode,
  ask: (store: IDBObjectStore) => IDBRequest,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open("hymn-freeshow", 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const work = db.transaction(STORE, mode);
      const request = ask(work.objectStore(STORE));
      work.oncomplete = () => resolve(request.result);
      work.onabort = () => reject(work.error);
      work.addEventListener("complete", () => db.close());
      work.addEventListener("abort", () => db.close());
    };
  });
}

// Private browsing or a full disk can refuse storage; the background then lasts until the page closes.
export const loadBackdrop = () =>
  inStore<Backdrop | undefined>("readonly", (store) => store.get("current")).catch(() => undefined);

export const saveBackdrop = (backdrop: Backdrop | null) =>
  inStore<void>("readwrite", (store) =>
    backdrop ? store.put(backdrop, "current") : store.delete("current"),
  ).catch(() => undefined);
