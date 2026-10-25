import type { CSSProperties } from "react";
import { getAllPack, getPacks, type BeatKind } from "@/content/beats";
import { BackLink } from "./BackLink";
import { Cover } from "./Cover";
import { VhsCard } from "./VhsCard";
import styles from "./PackGrid.module.css";

// /beats and /loops: a title, an "All" card with everything of that kind, then the monthly packs.
export function PackGrid({ kind, title }: { kind: BeatKind; title: string }) {
  // The "All" card first, then the monthly packs, newest first.
  const all = getAllPack(kind);
  const packs = all ? [all, ...getPacks(kind)] : getPacks(kind);
  const sizes = "(min-width: 1068px) 320px, (min-width: 735px) 45vw, 90vw";
  return (
    <div className={styles.page}>
      <div className="wrap">
        <div className="enter">
          <BackLink href="/browse">Back</BackLink>
        </div>
        <h1 className={`enter ${styles.title}`} style={{ "--i": 1 } as CSSProperties}>
          {title}
        </h1>
        {packs.length === 0 ? (
          <p className={`enter ${styles.empty}`} style={{ "--i": 2 } as CSSProperties}>
            Nothing here yet.
          </p>
        ) : (
          <ul className={styles.grid}>
            {packs.map((p, i) => {
              const count = `${p.tracks.length} ${p.tracks.length === 1 ? "track" : "tracks"}`;
              return (
                <li key={p.href} className="enter" style={{ "--i": i + 2 } as CSSProperties}>
                  <VhsCard
                    href={p.href}
                    label={`Open ${p.title}, ${count}`}
                    title={p.label}
                    meta={count}
                    face={<Cover pack={p} sizes={sizes} />}
                    star
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
