# Hymns for FreeShow

A web page for the hymns of *Sacred Songs and Solos*. Visitors search the hymns, choose the
ones they will sing, and download one file that adds them all to [FreeShow](https://freeshow.app).
They need no account and no API key.

The hymns come from the Sacred Songs API, which must be running.

## What it does

- Finds hymns by number, title, author or any words in them.
- Shows the words of a hymn before you choose it.
- Puts the chosen hymns on a board, where you can reorder or remove them. The browser remembers
  the board for the next visit.
- Downloads the chosen hymns, or the whole collection, as one FreeShow `.project` file.

## Run it on your computer

You need [Bun](https://bun.sh) and the Sacred Songs API.

1. Start the Sacred Songs API. It normally runs at `http://localhost:8000`.
2. In this folder, install the packages and create your settings file:

   ```bash
   bun install
   cp .env.example .env.local
   ```

3. Start the site and open the address it prints:

   ```bash
   bun dev
   ```

## Settings

| Name           | Needed | Meaning                                                                     |
| -------------- | ------ | --------------------------------------------------------------------------- |
| `HYMN_API_URL` | Online | Address of the API. Without it, the site uses `http://localhost:8000`.      |
| `HYMN_API_KEY` | No     | Only when the API has `FREESHOW_REQUIRE_API_KEY=true`. Stays on the server. |

## Put it online

Any host that runs Next.js will do. Put the API online first, then set `HYMN_API_URL` on the host.

- Build command: `bun install && bun run build`
- Start command: `bun run start`

The site keeps the hymn list for about an hour, so a change in the database can take that long
to appear.

## Adding the file to FreeShow

1. Press `Ctrl` + `I` in FreeShow and choose **Project**.
2. Pick the downloaded `.project` file.

The songs go into the **Songs** category. The chosen hymns also open as a project, in order. If
you downloaded the whole collection, the project holds only a note; find the hymns in the
**Shows** tab.

Each song has a fixed id (`sss-23` for hymn 23), so adding it again replaces the earlier copy and
any edits made to it, unless that song is locked in FreeShow.

## Check the words

The words were read from a scan of the book by computer, so check each hymn before you project it.

Visitors can read the full steps at `/guide`. Its text is in `app/guide/page.tsx`.

## Other songs

On **Add another song** (`/?add=song`) visitors can add songs that are not in the book. The site asks
the API where the words are published and shows the links. Visitors paste the words themselves. The
words stay in their browser and are never sent to a server.

Visitors can edit the slides in the preview. Every change is written back into the words box, which
is the only copy of the song. The rules are in `lib/slide-edits.ts`. Hymns from the book can't be
edited on the site.

The search needs `FIRECRAWL_API_KEY` in the **API's** settings. Without it, visitors are offered a
Google search instead. Each visitor can search 6 times a minute.

## Slide design

Visitors can set the text, outline, shadow and background of the slides. One design is used for the
whole file and is kept in the browser. The rules are in `lib/look.ts`, and the fonts offered are
in its `FONTS` list. A new Google font also needs an entry in `app/look-fonts.ts` for the preview.

A background picture or video (`lib/backdrop.ts`) is kept in the browser's IndexedDB and is never
sent to a server. The download is then a zip, still named `.project`, holding `data.json` and the
file. FreeShow unpacks it to its own folder when it imports.

Songs with a design are written with no template, because FreeShow applies a song's template each
time it opens and would undo the design. A template on the Songs category, on a slide group or in
the output's style still wins.

## Copyright

The site shows only hymns whose words the API publishes. Copyright was checked under Nigerian law
only. People in other countries must check their own rules.

## Design

Three colours share the page: main (60%), oak brown (30%) and ribbon red (10%). They are set at the
top of `app/globals.css`. The list shows 20 hymns a page; change `PAGE_SIZE` in `lib/pages.ts`.

While no hymn is chosen, the board plays through random hymns, one every 7 seconds. Change
`SECONDS_PER_HYMN` in `app/board-screen.tsx`.

The animations use components copied into `components/` and `hooks/`. They are off for visitors
whose device asks for less motion.

| Library                                             | Used for                                           |
| --------------------------------------------------- | -------------------------------------------------- |
| [React Bits](https://reactbits.dev)                 | Hymn numbers that flip on the board                |
| [Animate UI](https://animate-ui.com)                | Page marker, rolling counts, and words that unfold |
| [Fancy Components](https://www.fancycomponents.dev) | The page title                                     |

## Checks

```bash
bun test
bun run lint
bun run build
```
