import Link from "next/link";
import { HymnPicker } from "./hymn-picker";
import { Logo } from "./logo";
import { Title } from "./title";

export default function Home() {
  return (
    <>
      <header className="on-secondary px-4 py-7 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <div className="flex flex-col gap-x-6 gap-y-4 sm:flex-row sm:items-center">
            <Logo />
            <div>
              <h1 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
                <Title>Sacred Songs and Solos</Title>
              </h1>
              <p className="mt-2 max-w-xl text-lg text-white/85">
                Choose the hymns you will sing, then add them all to FreeShow with one file.
              </p>
            </div>
          </div>
          <Link
            href="/guide"
            className="inline-flex min-h-12 items-center rounded border border-white/50 px-5 text-lg font-semibold hover:bg-black/25"
          >
            Read the full guide
          </Link>
        </div>
      </header>
      <main className="flex-1">
        <HymnPicker />
      </main>
      <section aria-labelledby="how" className="on-secondary px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 id="how" className="font-display text-2xl font-semibold">
            Adding the file to FreeShow
          </h2>
          <ol className="mt-4 grid list-decimal gap-x-10 gap-y-3 pl-5 sm:grid-cols-3">
            <li>Download your hymns here, on the computer that runs FreeShow.</li>
            <li>
              In FreeShow press <kbd>Ctrl</kbd> + <kbd>I</kbd> and choose <strong>Project</strong>.
            </li>
            <li>
              Pick the downloaded file. The songs open as a project, in your order, and stay in
              the <strong>Shows</strong> tab.
            </li>
          </ol>
          <p className="mt-5 max-w-2xl text-white/80">
            The words come from a computer reading of the book, so check each hymn before you
            project it. Copyright was checked for Nigeria only.
          </p>
        </div>
      </section>
    </>
  );
}
