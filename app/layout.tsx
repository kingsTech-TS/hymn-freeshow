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
      <body>{children}</body>
    </html>
  );
}
