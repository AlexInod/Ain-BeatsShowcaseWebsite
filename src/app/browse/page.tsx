import type { Metadata } from "next";
import { getPacks } from "@/content/beats";
import Link from "next/link";
import { BrowseCards } from "@/components/BrowseCards";
import { PixelWordmark } from "@/components/PixelWordmark";
import { site } from "@/content/site";
import styles from "./browse.module.css";

export const metadata: Metadata = { title: "Ain" };

const sections = [
  { href: "/beats", title: "Beats", kind: "beat" as const },
  { href: "/loops", title: "Loops", kind: "loop" as const },
];

// After the start screen: two cards, one for the beat packs and one for the loop packs.
export default function BrowsePage() {
  const cards = sections.map((s) => {
    const n = getPacks(s.kind).length;
    return { href: s.href, title: s.title, meta: `${n} ${n === 1 ? "pack" : "packs"}` };
  });
  return (
    <div className={styles.page}>
      <h1 className="sr-only">{site.handle}: beats and loops</h1>
      <div className={styles.inner}>
        {/* The small name takes you back to the start screen. */}
        <Link href="/" className={`enter ${styles.home}`} aria-label={`${site.handle}, back to start`}>
          <PixelWordmark className={styles.mark} />
        </Link>
        <BrowseCards sections={cards} />
      </div>
    </div>
  );
}
