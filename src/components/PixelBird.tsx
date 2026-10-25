"use client";

import { useEffect, useRef } from "react";

// A tiny pixel bird: a thin ">" pointing the way it flies (4 x 7 pixels, the beak at (3, 3)).
// Both wings start spread. The lower wing beats first (its tip moves a pixel, then its middle, then
// back the same way, one pixel per step) and the moment it is back, the top wing does the same. The
// cycle repeats with every step the same length, so the movement runs evenly.

type Pose = 0 | 1 | 2; // 0 spread, 1 tip moved, 2 tip and middle moved (wing level)
type Point = [number, number];

// Top wing: spread; tip dropped two rows; then the middle drops too, so the wing lies level.
const TOP_WING: Point[][] = [
  [[0, 0], [1, 1], [2, 2]],
  [[0, 2], [1, 1], [2, 2]],
  [[0, 2], [1, 2], [2, 2]],
];
// Lower wing: the same movement mirrored, upwards.
const BOTTOM_WING: Point[][] = [
  [[0, 6], [1, 5], [2, 4]],
  [[0, 4], [1, 5], [2, 4]],
  [[0, 4], [1, 4], [2, 4]],
];

type Step = { top: Pose; bottom: Pose };

// One full cycle: lower wing out and back, then top wing out and back.
const OUT_AND_BACK: Pose[] = [1, 2, 1, 0];
const CYCLE: Step[] = [
  ...OUT_AND_BACK.map((pose) => ({ top: 0 as Pose, bottom: pose })),
  ...OUT_AND_BACK.map((pose) => ({ top: pose, bottom: 0 as Pose })),
];
const STEP_MS = 120;

export function PixelBird({ width }: { width: number }) {
  const top = useRef<(SVGGElement | null)[]>([]);
  const bottom = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const show = (wing: (SVGGElement | null)[], pose: Pose) =>
      wing.forEach((g, i) => g?.setAttribute("visibility", i === pose ? "visible" : "hidden"));

    // Birds in a flock start at different points of the cycle so they do not beat in lockstep.
    let i = Math.floor(Math.random() * CYCLE.length);
    const tick = () => {
      const step = CYCLE[i];
      show(top.current, step.top);
      show(bottom.current, step.bottom);
      i = (i + 1) % CYCLE.length;
    };
    tick();
    const timer = window.setInterval(tick, STEP_MS);
    return () => window.clearInterval(timer);
  }, []);

  const wing = (shapes: Point[][], refs: React.RefObject<(SVGGElement | null)[]>) =>
    shapes.map((points, p) => (
      <g
        key={p}
        ref={(el) => {
          refs.current[p] = el;
        }}
        visibility={p === 0 ? "visible" : "hidden"}
      >
        {points.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--accent)" />
        ))}
      </g>
    ));

  return (
    <svg
      width={width}
      viewBox="0 0 4 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <rect x={3} y={3} width={1} height={1} fill="var(--accent)" />
      {wing(TOP_WING, top)}
      {wing(BOTTOM_WING, bottom)}
    </svg>
  );
}
