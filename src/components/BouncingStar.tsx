"use client";

import { useEffect, useRef } from "react";
import { PixelStar } from "./PixelStar";
import styles from "./BouncingStar.module.css";

// Seconds for one pass across, horizontally and vertically. Keep in step with the CSS.
const X_SECONDS = 7;
const Y_SECONDS = 5;

// The pixel star drifting across its frame and bouncing off the edges, like the logo on a
// paused DVD or VHS player. The two directions take 7 s and 5 s, so every 35 s both reach an edge
// at the same moment and the star lands exactly in a corner.
// Each star starts at a random point of its path on every visit, so no two cards move alike.
export function BouncingStar() {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // A negative delay starts the animation part-way through; a full back-and-forth is twice a pass.
    el.style.setProperty("--ox", `${-Math.random() * X_SECONDS * 2}s`);
    el.style.setProperty("--oy", `${-Math.random() * Y_SECONDS * 2}s`);
    el.dataset.ready = "";
  }, []);

  return (
    <span ref={ref} className={styles.lane} aria-hidden="true">
      <PixelStar className={styles.star} />
    </span>
  );
}
