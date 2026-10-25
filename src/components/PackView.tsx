"use client";

import type { CSSProperties } from "react";
import { shortDate, trackName, type Pack } from "@/content/beats";
import { site } from "@/content/site";
import { usePlayer } from "./player/PlayerProvider";
import { BackLink } from "./BackLink";
import { BouncingStar } from "./BouncingStar";
import { Cover } from "./Cover";
import styles from "./PackView.module.css";

// An opened pack: the cover on the left, the title, play and shuffle, and the numbered track list.
export function PackView({ pack }: { pack: Pack }) {
  const { current, playing, play, toggle } = usePlayer();
  const playable = pack.tracks.filter((t) => t.src);
  const inPack = current && pack.tracks.some((t) => t.slug === current.slug);
  const count = `${pack.tracks.length} ${pack.tracks.length === 1 ? "track" : "tracks"}`;

  const onPlay = () => {
    if (inPack) toggle();
    else if (playable[0]) play(playable[0], pack.tracks, pack.href);
  };
  const onShuffle = () => {
    if (playable.length === 0) return;
    // Shuffle: the whole pack in a random order (Fisher-Yates, so every order is equally likely).
    const order = [...playable];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    play(order[0], order, pack.href);
  };

  return (
    <div className={`wrap ${styles.page}`}>
      <div className="enter">
        <BackLink href={pack.kind === "beat" ? "/beats" : "/loops"}>
          {pack.kind === "beat" ? "Beats" : "Loops"}
        </BackLink>
      </div>
      <div className={styles.view}>
      <div className={styles.cover}>
        <div className={styles.tape}>
          <Cover pack={pack} sizes="(min-width: 735px) 405px, 90vw" preload />
          <BouncingStar />
        </div>
      </div>

      <div className={styles.side}>
        <div className={`enter ${styles.head}`} style={{ "--i": 2 } as CSSProperties}>
          <div>
            <h1 className={styles.title}>{pack.title}</h1>
            <p className={styles.meta}>
              {site.handle} · {count}
            </p>
          </div>
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.shuffle}
              onClick={onShuffle}
              disabled={playable.length === 0}
              aria-label="Shuffle"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  d="M3 7h3.5c2 0 3.2 1 4.2 2.6l2.6 4.8c1 1.6 2.2 2.6 4.2 2.6H21M3 17h3.5c1.4 0 2.4-.5 3.2-1.3M14.3 8.3C15.1 7.5 16.1 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className={styles.play}
              onClick={onPlay}
              disabled={playable.length === 0}
              aria-label={inPack && playing ? "Pause" : "Play"}
            >
              {inPack && playing ? (
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
                  <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {pack.tracks.length === 0 && (
          <p className={`enter ${styles.emptyNote}`} style={{ "--i": 3 } as CSSProperties}>
            Nothing in this pack yet.
          </p>
        )}
        <ol className={styles.list}>
          {pack.tracks.map((t, i) => {
            const isCurrent = current?.slug === t.slug;
            return (
              <li key={t.slug} className="enter" style={{ "--i": i + 4 } as CSSProperties}>
                <button
                  type="button"
                  className={styles.row}
                  data-current={isCurrent || undefined}
                  onClick={() => (isCurrent ? toggle() : play(t, pack.tracks, pack.href))}
                  disabled={!t.src}
                >
                  <span className={styles.num}>{i + 1}</span>
                  <span className={styles.text}>
                    <span className={styles.name}>{trackName(t)}</span>
                    <span className={styles.date}>
                      {shortDate(t.released)}
                      {!t.src && " · preview soon"}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      </div>
    </div>
  );
}
