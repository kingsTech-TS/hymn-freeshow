import type { Metadata } from "next";
import { Besley, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const besley = Besley({ variable: "--font-besley", subsets: ["latin"] });
const sourceSans = Source_Sans_3({ variable: "--font-source-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sacred Songs and Solos for FreeShow",
  description:
    "Search the hymns of Sacred Songs and Solos, choose the ones you will sing, and add them to FreeShow in one file.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${besley.variable} ${sourceSans.variable}`}>
      <body>
        {children}
        {/* The extra space below keeps the phone's board button off the text. */}
        <footer className="on-secondary px-4 pb-24 sm:px-8 lg:pb-8">
          <div className="mx-auto max-w-6xl border-t border-white/25 pt-6">
            <p className="font-semibold">Created by Ndunewe Solomon</p>
            <p className="text-white/80">Christ Chosen Church of God, Oremeji</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
