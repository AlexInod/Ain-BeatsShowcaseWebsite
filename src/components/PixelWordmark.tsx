// The name "Ain" as a minimal pixel wordmark: upright one-pixel strokes on a 10-row grid in the
// brand pink.

/** The word as rows: "#" is a pixel, "." is empty. */
export const WORDMARK = [
  ".###.........",
  "#...#........",
  "#...#..#.....",
  "#...#........",
  "#####..#..###.",
  "#...#..#..#..#",
  "#...#..#..#..#",
  "#...#..#..#..#",
  "#...#..#..#..#",
  "#...#..#..#..#",
].map((row) => row.padEnd(14, "."));
export const WORDMARK_SIZE = { cols: WORDMARK[0].length, rows: WORDMARK.length };

/** Whether the art covers point (x, y), given in px from the top left of a box `width` wide. */
export function wordmarkCovers(x: number, y: number, width: number): boolean {
  const unit = width / WORDMARK_SIZE.cols;
  return WORDMARK[Math.floor(y / unit)]?.[Math.floor(x / unit)] === "#";
}

export function PixelWordmark({ className }: { className?: string }) {
  const cells: [number, number][] = [];
  WORDMARK.forEach((row, y) => [...row].forEach((ch, x) => ch === "#" && cells.push([x, y])));
  return (
    <svg
      className={className}
      viewBox={`0 0 ${WORDMARK_SIZE.cols} ${WORDMARK_SIZE.rows}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--accent)" />
      ))}
    </svg>
  );
}
