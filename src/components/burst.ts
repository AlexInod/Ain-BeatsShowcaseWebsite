// Breaks a small pixel sprite apart: every visible pixel of the SVG splits into four smaller
// squares that fly outwards, spin a little and fade. The pieces live in a fixed layer above the page
// and remove themselves.

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function burst(svg: SVGSVGElement, colour: string): void {
  // Only the pixels showing right now: wing poses that are switched off do not count.
  const pixels = [...svg.querySelectorAll("rect")].filter((r) => getComputedStyle(r).visibility !== "hidden");
  if (pixels.length === 0) return;

  const box = svg.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;

  const layer = document.createElement("div");
  Object.assign(layer.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "50" });
  document.body.appendChild(layer);

  let longest = 0;
  for (const rect of pixels) {
    const r = rect.getBoundingClientRect();
    const half = r.width / 2;
    for (const [ox, oy] of [[0, 0], [half, 0], [0, half], [half, half]]) {
      const piece = document.createElement("span");
      const x = r.left + ox;
      const y = r.top + oy;
      Object.assign(piece.style, {
        position: "absolute",
        left: `${x}px`,
        top: `${y}px`,
        width: `${half}px`,
        height: `${half}px`,
        background: colour,
      });
      layer.appendChild(piece);

      // Away from the bird's centre, with scatter, and a little gravity at the end.
      const angle = Math.atan2(y - cy, x - cx) + rand(-0.8, 0.8);
      const dist = rand(18, 60);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const duration = rand(420, 720);
      longest = Math.max(longest, duration);
      piece.animate(
        [
          { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
          { transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) rotate(${rand(-90, 90)}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy + 14}px) rotate(${rand(-180, 180)}deg)`, opacity: 0 },
        ],
        { duration, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" },
      );
    }
  }
  window.setTimeout(() => layer.remove(), longest + 50);
}
