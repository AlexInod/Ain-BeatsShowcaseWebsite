"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { burst } from "./burst";
import { PixelBird } from "./PixelBird";
import styles from "./Birds.module.css";

type Bird = { dx: number; dy: number; gone?: boolean };
type Flock = { id: number; top: number; seconds: number; drift: number; birds: Bird[] };

const BIRD_W = 15; // px
const MAX_FLOCKS = 3;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

// A loose V formation: the leader in front, the others staggered behind and to either side.
function formation(size: number): Bird[] {
  const birds: Bird[] = [{ dx: 0, dy: 0 }];
  for (let i = 1; i < size; i++) {
    const rank = Math.ceil(i / 2);
    const side = i % 2 === 0 ? 1 : -1;
    birds.push({
      dx: -rank * rand(26, 38),
      dy: side * rank * rand(12, 20),
    });
  }
  return birds;
}

// Little flocks of 2 to 6 pink pixel birds crossing the start screen from left to right at random
// heights, never through the band where the name sits. Click a bird and it bursts into its pixels,
// a little game for fun; a hit never leaves the start screen.
export function Birds({ avoid }: { avoid: RefObject<HTMLElement | null> }) {
  const sky = useRef<HTMLDivElement | null>(null);
  const [flocks, setFlocks] = useState<Flock[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;

    const spawn = () => {
      const area = sky.current?.getBoundingClientRect();
      const name = avoid.current?.getBoundingClientRect();
      if (area && area.height > 0) {
        const size = 2 + Math.floor(Math.random() * 5);
        const birds = formation(size);
        const ys = birds.map((b) => b.dy);
        const above = -Math.min(...ys); // how far the flock reaches above the leader
        const below = Math.max(...ys) + 32; // and below, plus a bird's height

        // Free bands: above and below the name, with some breathing room around it.
        const margin = 40;
        const nameTop = name ? name.top - area.top - margin : area.height / 2;
        const nameBottom = name ? name.bottom - area.top + margin : area.height / 2;
        const bands = [
          [area.height * 0.06 + above, nameTop - below],
          [nameBottom + above, area.height * 0.94 - below],
        ].filter(([lo, hi]) => hi > lo);

        if (bands.length > 0) {
          const [lo, hi] = bands[Math.floor(Math.random() * bands.length)];
          const flock: Flock = {
            id: nextId.current++,
            top: rand(lo, hi),
            seconds: rand(14, 24),
            drift: rand(-24, 24),
            birds,
          };
          setFlocks((all) => (all.length >= MAX_FLOCKS ? all : [...all, flock]));
        }
      }
      timer = window.setTimeout(spawn, rand(2500, 6000));
    };

    timer = window.setTimeout(spawn, 400);
    return () => window.clearTimeout(timer);
  }, [avoid]);

  // One listener for the whole page: a press near a bird (within HIT px) breaks it apart. Birds
  // themselves take no pointer events, so the cursor never changes as they fly past.
  useEffect(() => {
    const HIT = 14;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const root = sky.current;
      if (!root) return;
      let best: { el: HTMLElement; d: number } | null = null;
      for (const el of root.querySelectorAll<HTMLElement>("[data-bird]")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
        const d = Math.hypot(dx, dy);
        if (d <= HIT && (!best || d < best.d)) best = { el, d };
      }
      if (!best) return;
      // A hit is the whole press: do not also start the way in, select text or focus anything.
      e.preventDefault();
      e.stopPropagation();
      const svg = best.el.querySelector<SVGSVGElement>("svg");
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
      if (svg) burst(svg, accent);
      const [flockId, index] = (best.el.dataset.bird ?? "").split(":").map(Number);
      setFlocks((all) =>
        all.map((f) =>
          f.id === flockId ? { ...f, birds: f.birds.map((bird, i) => (i === index ? { ...bird, gone: true } : bird)) } : f,
        ),
      );
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, []);

  return (
    <div ref={sky} className={styles.sky} aria-hidden="true">
      {flocks.map((f) => (
        <div
          key={f.id}
          className={styles.flock}
          style={{ top: f.top, "--seconds": `${f.seconds}s`, "--drift": `${f.drift}px` } as CSSProperties}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setFlocks((all) => all.filter((x) => x.id !== f.id));
          }}
        >
          {f.birds.map((b, i) =>
            // A bird that was hit is gone for good: nothing of it is drawn any more.
            b.gone ? null : (
              <span key={i} className={styles.bird} style={{ left: b.dx, top: b.dy }} data-bird={`${f.id}:${i}`}>
                <PixelBird width={BIRD_W} />
              </span>
            ),
          )}
        </div>
      ))}
    </div>
  );
}
