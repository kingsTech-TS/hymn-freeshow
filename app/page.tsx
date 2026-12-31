import { HymnPicker } from "./hymn-picker";
import { Title } from "./title";

export default function Home() {
  return (
    <>
      <header className="on-secondary px-4 py-7 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
            <Title>Sacred Songs and Solos</Title>
          </h1>
          <p className="mt-2 max-w-xl text-lg text-white/85">
            Choose the hymns you will sing, then add them all to FreeShow with one file.
          </p>
        </div>
      </header>
      <main className="flex-1">
        <HymnPicker />
      </main>
      <section aria-labelledby="how" className="on-secondary px-4 pt-10 pb-24 sm:px-8 lg:pb-10">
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
          <p className="mt-6 max-w-2xl">
            <strong>Have you edited these hymns in FreeShow?</strong> Adding a hymn again replaces
            the copy you have. Lock a song in FreeShow first to keep your version.
          </p>
          <p className="mt-3 max-w-2xl text-white/80">
            The words were read from a scan of the book by computer, so check each hymn before you
            project it. Copyright was checked for Nigeria only; in another country, check your own
            rules.
          </p>
        </div>
      </section>
    </>
  );
}
