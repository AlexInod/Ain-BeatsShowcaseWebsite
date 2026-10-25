// A pink pixel-art star, drawn only as its outline on a 13x13 grid.
const OUTLINE = [
  "......#......",
  ".....#.#.....",
  ".....#.#.....",
  "....#...#....",
  "#####...#####",
  ".#.........#.",
  "..#.......#..",
  "...#.....#...",
  "...#.....#...",
  "..#...#...#..",
  "..#..#.#..#..",
  ".#..#...#..#.",
  ".###.....###.",
];
const SIZE = OUTLINE.length;

export function PixelStar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${SIZE} ${SIZE}`} shapeRendering="crispEdges" aria-hidden="true">
      {OUTLINE.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--accent)" /> : null,
        ),
      )}
    </svg>
  );
}
