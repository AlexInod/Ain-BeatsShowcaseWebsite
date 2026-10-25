import type { Metadata } from "next";
import { Inter, Pinyon_Script, Pixelify_Sans } from "next/font/google";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import { Player } from "@/components/player/Player";
import { PageTransition } from "@/components/PageTransition";
import { site } from "@/content/site";
import "./globals.css";

// Inter stands in for SF Pro on systems that do not have it.
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
// A pixel face for titles in the player, drawn like the name on the start screen.
const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixel", display: "swap" });
const wordmark = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--font-wordmark", display: "swap" });

export const metadata: Metadata = {
  title: site.handle,
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script below adds the "js" class before React starts, so the class list differs
    // from the server on purpose; tell React not to warn about it.
    <html lang="en" className={`${sans.variable} ${wordmark.variable} ${pixel.variable}`} suppressHydrationWarning>
      <body>
        {/* Entrance animations only hide content once this class is present, so the page reads without JavaScript. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <PlayerProvider>
          <main>{children}</main>
          <Player />
          <PageTransition />
        </PlayerProvider>
      </body>
    </html>
  );
}
