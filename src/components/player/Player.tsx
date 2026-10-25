"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePlayer, usePlayerTime } from "./PlayerProvider";
import { audioUrl } from "./audioUrl";
import { Waveform } from "./Waveform";
import styles from "./Player.module.css";

function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const Icon = {
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
  pause: (
    <>
      <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
    </>
  ),
  prev: (
    <>
      <rect x="5" y="6" width="2.5" height="12" rx="1" fill="currentColor" />
      <path d="M19 6v12l-9.5-6z" fill="currentColor" />
    </>
  ),
  next: (
    <>
      <rect x="16.5" y="6" width="2.5" height="12" rx="1" fill="currentColor" />
      <path d="M5 6v12l9.5-6z" fill="currentColor" />
    </>
  ),
  repeat: (
    <path
      d="M4 11V9a3 3 0 0 1 3-3h11m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H6m3 3-3-3 3-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  volume: (
    <>
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" />
      <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  close: <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  muted: (
    <>
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
};

const Svg = ({ children, size = 20 }: { children: ReactNode; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    {children}
  </svg>
);

// The bar at the foot of the page once a beat plays: the title in the pixel face of the name,
// previous / play / next, the beat's waveform (click it to move through the beat), repeat and the
// volume. Space plays and pauses.
export function Player() {
  const p = usePlayer();
  const { current, playing, volume, muted, repeat, hasNext, toggle } = p;
  const { time, duration } = usePlayerTime();

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--player-height", current ? "var(--player-reserve)" : "0px");
    return () => root.style.setProperty("--player-height", "0px");
  }, [current]);

  // Space bar plays and pauses, unless the visitor is typing or on a button that uses it.
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      // Ignore the key's auto-repeat while it is held down.
      if (e.code !== "Space" || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input, textarea, select, button, a, [contenteditable]")) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, toggle]);

  if (!current) return null;

  const details = [current.kind, current.bpm && `${current.bpm} BPM`, current.key].filter(Boolean).join(" · ");
  const shownVolume = muted ? 0 : volume;

  return (
    <div className={styles.bar} role="region" aria-label="Now playing">
      <div className={styles.left}>
        <div className={styles.transport}>
          <button type="button" className={styles.small} onClick={p.prev} aria-label="Previous">
            <Svg>{Icon.prev}</Svg>
          </button>
          <button
            type="button"
            className={styles.toggle}
            onClick={toggle}
            aria-label={playing ? `Pause ${current.title}` : `Play ${current.title}`}
          >
            <Svg>{playing ? Icon.pause : Icon.play}</Svg>
          </button>
          <button type="button" className={styles.small} onClick={p.next} disabled={!hasNext} aria-label="Next">
            <Svg>{Icon.next}</Svg>
          </button>
        </div>

        <div className={styles.titleBlock}>
          {/* The title leads back to the pack the beat was started from. */}
          {p.origin ? (
            <Link href={p.origin} className={styles.titleLink} title="Back to this pack">
              <p className={styles.title}>{current.title}</p>
            </Link>
          ) : (
            <p className={styles.title}>{current.title}</p>
          )}
          <p className={styles.meta}>{details}</p>
        </div>
      </div>

      <div className={styles.progress}>
        <span className={styles.time}>{clock(time)}</span>
        <Waveform
          src={current.src ? audioUrl(current.src) : ""}
          time={time}
          duration={duration}
          onSeek={p.seek}
        />
        <span className={styles.time}>{clock(duration)}</span>
      </div>

      <div className={styles.right}>
        <div className={styles.extras}>
          <button
            type="button"
            className={styles.small}
            onClick={p.toggleRepeat}
            aria-pressed={repeat}
            aria-label="Repeat this beat"
            data-on={repeat || undefined}
          >
            <Svg>{Icon.repeat}</Svg>
          </button>
          <button type="button" className={styles.small} onClick={p.toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
            <Svg>{muted || volume === 0 ? Icon.muted : Icon.volume}</Svg>
          </button>
          <input
            className={`${styles.range} ${styles.volume}`}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={shownVolume}
            onChange={(e) => p.setVolume(Number(e.target.value))}
            aria-label="Volume"
            style={{ "--fill": `${shownVolume * 100}%` } as CSSProperties}
          />
        </div>

        <button type="button" className={`${styles.small} ${styles.close}`} onClick={p.close} aria-label="Close the player">
          <Svg>{Icon.close}</Svg>
        </button>
      </div>
    </div>
  );
}
