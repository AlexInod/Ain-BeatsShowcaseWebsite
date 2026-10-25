"use client";

import { useEffect, useRef, useState } from "react";
import { getPeaks } from "./peaks";
import styles from "./Waveform.module.css";

type Props = {
  /** The audio file, as the player loads it (already URL-encoded). */
  src: string;
  time: number;
  duration: number;
  onSeek: (seconds: number) => void;
};

const BAR = 2; // px wide
const GAP = 1; // px between bars
const STEP = 2; // bar heights snap to this many px, for a pixel look
// Wait this long on a beat before loading its waveform, so skipping through beats costs nothing.
const SETTLE_MS = 300;

function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// The beat's waveform as square pixel bars: pink up to where the beat is, grey after. A
// transparent range input lies on top, so a click, a drag or the arrow keys move through the beat.
export function Waveform({ src, time, duration, onSeek }: Props) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [peaks, setPeaks] = useState<{ src: string; values: number[] } | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // Colours from CSS, read once the canvas is laid out rather than on every frame.
  const colours = useRef({ played: "#f23aa0", rest: "#c7c7cc" });

  useEffect(() => {
    const abort = new AbortController();
    const wait = window.setTimeout(() => {
      getPeaks(src, abort.signal)
        .then((values) => setPeaks({ src, values }))
        .catch(() => undefined);
    }, SETTLE_MS);
    return () => {
      window.clearTimeout(wait);
      abort.abort();
    };
  }, [src]);

  // Size the canvas only when its box changes, and pick up the colours then.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);
      const height = Math.floor(entry.contentRect.height);
      const dpr = window.devicePixelRatio || 1;
      el.width = width * dpr;
      el.height = height * dpr;
      const css = getComputedStyle(el);
      colours.current = {
        played: css.getPropertyValue("--played").trim() || colours.current.played,
        rest: css.getPropertyValue("--rest").trim() || colours.current.rest,
      };
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const values = peaks?.src === src ? peaks.values : null;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    const { width, height } = size;
    if (!el || !ctx || width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const { played, rest } = colours.current;
    const bars = Math.max(1, Math.floor((width + GAP) / (BAR + GAP)));
    const progress = duration > 0 ? time / duration : 0;

    for (let i = 0; i < bars; i++) {
      // Until the peaks are in, a flat line of short bars stands in for the waveform.
      let v = 0.08;
      if (values) {
        const from = Math.floor((i / bars) * values.length);
        const to = Math.max(from + 1, Math.floor(((i + 1) / bars) * values.length));
        v = Math.max(...values.slice(from, to));
      }
      const h = Math.max(STEP, Math.round((v * height) / STEP) * STEP);
      const x = i * (BAR + GAP);
      ctx.fillStyle = (i + 0.5) / bars <= progress ? played : rest;
      ctx.fillRect(x, Math.round((height - h) / 2), BAR, h);
    }
  }, [values, size, time, duration]);

  return (
    <div className={styles.wave}>
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <input
        className={styles.input}
        type="range"
        min={0}
        max={duration || 0}
        step={1}
        value={Math.min(time, duration || 0)}
        onChange={(e) => onSeek(Number(e.target.value))}
        aria-label="Position in the beat"
        aria-valuetext={`${clock(time)} of ${clock(duration)}`}
      />
    </div>
  );
}
