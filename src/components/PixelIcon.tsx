// Small pixel-art icons in the brand pink, drawn on a grid like the name on the start screen.

const ICONS = {
  // A rounded square, the lens and the little flash dot.
  instagram: [
    ".#######.",
    "#.......#",
    "#.....#.#",
    "#..###..#",
    "#..#.#..#",
    "#..###..#",
    "#.......#",
    "#.......#",
    ".#######.",
  ],
  // An envelope with its flap.
  email: [
    ".........",
    "#########",
    "##.....##",
    "#.#...#.#",
    "#..#.#..#",
    "#...#...#",
    "#.......#",
    "#########",
    ".........",
  ],
} as const;

export type IconName = keyof typeof ICONS;

/** Whether the icon covers point (x, y), in px from the top left of a box `width` wide. */
export function iconCovers(name: IconName, x: number, y: number, width: number): boolean {
  const rows = ICONS[name];
  const unit = width / rows[0].length;
  return rows[Math.floor(y / unit)]?.[Math.floor(x / unit)] === "#";
}

export function PixelIcon({ name, className }: { name: IconName; className?: string }) {
  const rows = ICONS[name];
  return (
    <svg
      className={className}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--accent)" /> : null,
        ),
      )}
    </svg>
  );
}
