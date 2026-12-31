import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "../logo";
import { Contents } from "./contents";

export const metadata: Metadata = {
  title: "Adding hymns to FreeShow",
  description: "How to download hymns from Sacred Songs and Solos and open them in FreeShow.",
};

// Menu names are those of FreeShow 1.6.8 in English.
const sections: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "before",
    title: "Before you start",
    body: (
      <>
        <p>You need:</p>
        <ul>
          <li>
            the computer you project from, with{" "}
            <a href="https://freeshow.app">FreeShow</a> installed
          </li>
          <li>an internet connection to download the hymns; you can project them without one</li>
        </ul>
        <p>You do not need an account or a key.</p>
      </>
    ),
  },
  {
    id: "download",
    title: "Download your hymns",
    body: (
      <>
        <ol>
          <li>
            On the <Link href="/">hymn list</Link>, find a hymn by its number, title, author or any
            words you remember.
          </li>
          <li>
            Choose <strong>Add</strong>. The number goes up on the hymn board. On a phone,
            tap the floating board icon to open it. You can drag the icon to where it suits you.
          </li>
          <li>Use the arrows on the board to put the hymns in the order you will sing them.</li>
          <li>
            Under <strong>Name in FreeShow</strong>, type a name you will recognise, such as the
            date of the service.
          </li>
          <li>
            Choose <strong>Download</strong>. You get one file with a name like{" "}
            <code>Sunday 3 January 2027.project</code>, usually in your Downloads folder.
          </li>
        </ol>
        <p>You do not need to open the file yourself. FreeShow opens it in the next step.</p>
      </>
    ),
  },
  {
    id: "import",
    title: "Import the file",
    body: (
      <>
        <ol>
          <li>Open FreeShow.</li>
          <li>
            Press <kbd>Ctrl</kbd> + <kbd>I</kbd>, or <kbd>Command</kbd> + <kbd>I</kbd> on a Mac. The{" "}
            <strong>Import</strong> window opens.
          </li>
          <li>
            Choose <strong>Project</strong>.
          </li>
          <li>Select the file you downloaded and open it.</li>
          <li>
            Wait for the message <strong>Imported!</strong>
          </li>
        </ol>
      </>
    ),
  },
  {
    id: "find",
    title: "Find the hymns in FreeShow",
    body: (
      <>
        <p>The hymns are now in two places:</p>
        <table>
          <thead>
            <tr>
              <th scope="col">Where</th>
              <th scope="col">What you find</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Projects</th>
              <td>A project with the name you typed, with the hymns in your order</td>
            </tr>
            <tr>
              <th scope="row">Shows</th>
              <td>
                Every hymn you have imported, in the <strong>Songs</strong> category
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          Each hymn starts with its number, such as <code>23 - To God be the glory! great things</code>, so you
          can search for it by number. Verses and choruses are separate slides, and the chorus
          comes back after each verse where the book repeats it.
        </p>
      </>
    ),
  },
  {
    id: "whole-book",
    title: "Import every hymn at once",
    body: (
      <>
        <p>
          Choose <strong>Download all</strong> above the hymn list, then import the file in the
          same way. It is larger, so give FreeShow a moment.
        </p>
        <p>
          This project holds only a note, because a list of every hymn would be too long to use.
          Look for the hymns under <strong>Shows</strong>.
        </p>
      </>
    ),
  },
  {
    id: "other-songs",
    title: "Add a song that is not in the book",
    body: (
      <>
        <ol>
          <li>
            Open <Link href="/?add=song">Add another song</Link>, above the hymn list.
          </li>
          <li>
            Type the title and the artist, then choose <strong>Find the words online</strong>. You
            get links to pages about the song.
          </li>
          <li>Open a page, copy the words, and paste them into the box.</li>
          <li>
            Check the slides below the box. To name a part, put <code>Verse 1</code> or{" "}
            <code>Chorus</code> on a line of its own above it.
          </li>
          <li>
            To change a slide, choose it. You can edit its words, rename its part, move it, sing it
            again or remove it. <strong>Add a slide</strong> is below the last one, and{" "}
            <strong>Undo</strong> takes back your last change.
          </li>
          <li>
            Choose <strong>Put it on the board</strong>. The song downloads in the same file as
            your hymns.
          </li>
        </ol>
        <p>
          Use only words you have permission to project. Most modern songs need a church licence,
          such as CCLI.
        </p>
        <p>
          Your songs are kept in your browser on that device. Nobody else sees them, and clearing
          the browser&apos;s data deletes them.
        </p>
      </>
    ),
  },
  {
    id: "design",
    title: "Choose how the slides look",
    body: (
      <>
        <ol>
          <li>
            Choose <strong>Slide design</strong> above the hymn list or on your board.
          </li>
          <li>
            Set the text, outline, shadow and background. The slide in the panel shows the result.
          </li>
          <li>
            To put a picture or video behind the words, choose it under{" "}
            <strong>Background</strong>. If the words are hard to read, darken it.
          </li>
          <li>
            Choose <strong>Done</strong>, then download and import your file as usual.
          </li>
        </ol>
        <p>
          The design goes on every song in the file. To change songs you have already imported,
          download and import them again.
        </p>
        <p>
          A picture or video travels inside the file you download, and FreeShow saves its own copy when
          you import it. Use only one you have permission to show.
        </p>
        <p>
          Fonts marked “needs internet” are fetched by FreeShow from Google. For a computer that
          is offline, choose one of the others.
        </p>
        <p>
          <strong>If your design does not show in FreeShow</strong>, a template there is replacing
          it. Look for a template on the <strong>Songs</strong> category, on the slide groups, and
          in the style of your output.
        </p>
      </>
    ),
  },
  {
    id: "edits",
    title: "Keep your own changes",
    body: (
      <>
        <div className="doc-note">
          <p>
            <strong>Importing a hymn again replaces the copy you have.</strong> Any changes you
            made to that hymn in FreeShow are lost, unless you locked it first.
          </p>
        </div>
        <p>To lock a hymn:</p>
        <ol>
          <li>Open the hymn in FreeShow.</li>
          <li>
            At the top of the hymn, choose <strong>More options</strong> (the three dots).
          </li>
          <li>
            Choose <strong>Lock for editing</strong>. A tick shows that it is locked.
          </li>
        </ol>
        <p>Choose it again when you want to edit the hymn or accept a new copy.</p>
      </>
    ),
  },
  {
    id: "problems",
    title: "If something goes wrong",
    body: (
      <dl>
        <dt>I cannot see my file when I choose Project</dt>
        <dd>
          Look in your Downloads folder for a file that ends in <code>.project</code>. If you
          downloaded it on a phone or another computer, copy it to the computer that runs FreeShow.
        </dd>
        <dt>A hymn did not change after I imported it again</dt>
        <dd>
          It is probably locked. Unlock it as described in{" "}
          <a href="#edits">Keep your own changes</a>, then import the file again.
        </dd>
        <dt>The project appears twice</dt>
        <dd>
          Each import makes a new project. Delete the one you do not need; the hymns stay under{" "}
          <strong>Shows</strong>.
        </dd>
        <dt>I cannot find a hymn on this site</dt>
        <dd>
          Some hymns in the book are left out because their copyright is not settled. Try searching
          for the first line, because the title may be spelled differently.
        </dd>
        <dt>The hymn list does not load</dt>
        <dd>
          The hymn server may be starting. Wait a minute, then choose <strong>Try again</strong>.
        </dd>
      </dl>
    ),
  },
  {
    id: "words",
    title: "Check the words and copyright",
    body: (
      <>
        <p>
          A computer read the words from a scan of the book, so there may be mistakes. Read each
          hymn through before you project it.
        </p>
        <p>
          Copyright was checked under the law of Nigeria only. In another country, check your own
          rules before you use a hymn.
        </p>
      </>
    ),
  },
];

const entries = sections.map(({ id, title }) => ({ id, title }));

export default function Guide() {
  return (
    <>
      <header className="on-secondary px-4 py-7 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center underline underline-offset-4 print:hidden"
          >
            Back to the hymns
          </Link>
          <div className="mt-2 flex flex-col gap-x-6 gap-y-4 sm:flex-row sm:items-center">
            <Logo />
            <div>
              <h1 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
                Adding hymns to FreeShow
              </h1>
              <p className="mt-2 max-w-xl text-lg text-white/85">
                From choosing a hymn here to seeing it in FreeShow.
              </p>
            </div>
          </div>
        </div>
      </header>
      <div className="flex-1 px-4 py-8 sm:px-8 lg:py-12">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="On this page" className="print:hidden">
            <details className="group rounded border border-line px-4 lg:hidden">
              <summary className="flex min-h-12 cursor-pointer items-center justify-between font-semibold">
                On this page
                <span aria-hidden="true" className="transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <ul className="pb-3">
                {entries.map(({ id, title }) => (
                  <li key={id}>
                    <a href={`#${id}`} className="flex min-h-11 items-center underline">
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
            <div className="sticky top-8 hidden lg:block">
              <p className="mb-2 font-semibold">On this page</p>
              <Contents entries={entries} />
            </div>
          </nav>
          <main className="doc min-w-0">
            {sections.map(({ id, title, body }) => (
              <section key={id} aria-labelledby={id}>
                <h2 id={id}>{title}</h2>
                {body}
              </section>
            ))}
            <Link
              href="/"
              className="mt-10 inline-flex min-h-12 items-center rounded bg-accent px-6 text-lg font-semibold text-white hover:bg-accent-deep print:hidden"
            >
              Choose your hymns
            </Link>
          </main>
        </div>
      </div>
    </>
  );
}
