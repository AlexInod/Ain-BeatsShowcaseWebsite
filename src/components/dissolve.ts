// Dissolves an element into small pixels: random pixels are taken away one after another until
// nothing is left, and some of them drift off as dust.
//
// The pixels are removed with a CSS mask on the element itself (a canvas grid turned into a mask
// image every frame), so whatever is behind the element shows through cleanly: no painted patches.
// The dust is drawn on a separate canvas overlay. When the last pixel is gone, `onGone` runs
// (hide the element and move on); the dust keeps drifting for a moment after.
// Returns a function that cancels it all: the loop stops, the dust layer goes, the element comes
// back whole and `onGone` never runs (for when the visitor leaves mid-way).

const CELL = 6; // px per pixel, by default
const DISSOLVE_MS = 450;
const DUST_CHANCE = 0.3;
const DUST_MS = 450;
const PAD = 140; // room around the element for the dust

type Dust = { x: number; y: number; vx: number; vy: number; born: number; colour: number };

type Options = {
  /** Extra px around the element to include, for content that spills out of its box (script flourishes). */
  bleed?: number;
  /** Colours the dust is drawn in, picked at random. Defaults to ink with a little pink. */
  dust?: string[];
  /** Share of removed pixels that drift off as dust, 0 to 1. */
  dustChance?: number;
  /** The element is a line of text: dust only rises from pixels the letters actually cover. */
  text?: boolean;
  /** Size of one pixel of the break-up, in px (default 6). Smaller for small things. */
  cell?: number;
  /** Dust only rises where this returns true; x and y are px from the element's top left. */
  covers?: (x: number, y: number) => boolean;
};

type Rect = { left: number; top: number; width: number; height: number };

// Which grid cells the element's text covers, found by drawing the text onto a scratch canvas
// with the same font and size, scaled to where it sits on screen.
function textCoverage(el: HTMLElement | SVGElement, rect: Rect, cols: number, rows: number): Uint8Array {
  const covered = new Uint8Array(cols * rows);
  const text = el.textContent ?? "";
  const range = document.createRange();
  range.selectNodeContents(el);
  const box = range.getBoundingClientRect();
  const cs = getComputedStyle(el);

  const scratch = document.createElement("canvas");
  scratch.width = Math.ceil(rect.width);
  scratch.height = Math.ceil(rect.height);
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx || !text.trim()) return covered.fill(1);

  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const m = ctx.measureText(text);
  const scale = m.width > 0 ? box.width / m.width : 1;
  const ascent = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8;
  const descent = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
  // Centre the drawn line in the text's own box, the way the browser lays out a single line.
  const lineScale = box.height / (ascent + descent) || scale;
  ctx.save();
  ctx.translate(box.left - rect.left, box.top - rect.top);
  ctx.scale(scale, lineScale);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#000";
  ctx.fillText(text, 0, ascent);
  ctx.restore();

  const data = ctx.getImageData(0, 0, scratch.width, scratch.height).data;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let hit = 0;
      for (let y = r * CELL; y < Math.min((r + 1) * CELL, scratch.height) && !hit; y += 2) {
        for (let x = c * CELL; x < Math.min((c + 1) * CELL, scratch.width); x += 2) {
          if (data[(y * scratch.width + x) * 4 + 3] > 40) {
            hit = 1;
            break;
          }
        }
      }
      covered[r * cols + c] = hit;
    }
  }
  return covered;
}

export function dissolve(el: HTMLElement | SVGElement, onGone: () => void, options: Options = {}): () => void {
  const box = el.getBoundingClientRect();
  const cell = options.cell ?? CELL;
  const bleed = options.bleed ?? 0;
  const rect: Rect = {
    left: box.left - bleed,
    top: box.top - bleed,
    width: box.width + bleed * 2,
    height: box.height + bleed * 2,
  };
  const cols = Math.ceil(rect.width / cell);
  const rows = Math.ceil(rect.height / cell);
  const total = cols * rows;
  let covered: Uint8Array | null = null;
  if (options.covers) {
    covered = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      const x = (i % cols) * cell + cell / 2 - bleed;
      const y = Math.floor(i / cols) * cell + cell / 2 - bleed;
      covered[i] = options.covers(x, y) ? 1 : 0;
    }
  } else if (options.text) {
    covered = cell === CELL ? textCoverage(el, rect, cols, rows) : null;
  }

  // A random order in which the pixels disappear.
  const order = Array.from({ length: total }, (_, i) => i);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  // The mask: opaque where the element still shows, cleared cell by cell.
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(rect.width);
  mask.height = Math.ceil(rect.height);
  const mctx = mask.getContext("2d");
  const maskStyle = (url: string) => {
    for (const prefix of ["", "-webkit-"]) {
      el.style.setProperty(`${prefix}mask-image`, `url(${url})`);
      el.style.setProperty(`${prefix}mask-size`, `${rect.width}px ${rect.height}px`);
      el.style.setProperty(`${prefix}mask-position`, `${-bleed}px ${-bleed}px`);
      el.style.setProperty(`${prefix}mask-repeat`, "no-repeat");
      el.style.setProperty(`${prefix}mask-clip`, "no-clip");
    }
  };
  const clearMask = () => {
    for (const prefix of ["", "-webkit-"]) {
      for (const p of ["mask-image", "mask-size", "mask-position", "mask-repeat", "mask-clip"]) {
        el.style.removeProperty(`${prefix}${p}`);
      }
    }
  };
  if (mctx) {
    mctx.fillStyle = "#000";
    mctx.fillRect(0, 0, mask.width, mask.height);
  }

  // The dust overlay.
  const width = rect.width + PAD * 2;
  const height = rect.height + PAD * 2;
  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  Object.assign(canvas.style, {
    position: "fixed",
    left: `${rect.left - PAD}px`,
    top: `${rect.top - PAD}px`,
    width: `${width}px`,
    height: `${height}px`,
    pointerEvents: "none",
    zIndex: "50",
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx || !mctx) {
    canvas.remove();
    onGone();
    return () => undefined;
  }
  ctx.scale(dpr, dpr);

  const ink = "#1d1d1f";
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#f23aa0";
  const colours = options.dust ?? [ink, ink, ink, ink, ink, ink, ink, ink, accent];
  const chance = options.dustChance ?? DUST_CHANCE;

  const dust: Dust[] = [];
  let removed = 0;
  let gone = false;
  let cancelled = false;
  let raf = 0;
  let lastMask = -Infinity;
  const start = performance.now();

  const frame = (now: number) => {
    if (cancelled) return;
    const t = now - start;
    // Slow at first, then faster, so the element visibly thins out before it vanishes.
    const p = Math.min(1, t / DISSOLVE_MS);
    const target = Math.floor(total * p * p * (3 - 2 * p));

    if (!gone && removed < target) {
      for (; removed < target; removed++) {
        const i = order[removed];
        const cx = (i % cols) * cell;
        const cy = Math.floor(i / cols) * cell;
        mctx.clearRect(cx, cy, cell, cell);
        if ((!covered || covered[i]) && Math.random() < chance) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 40 + Math.random() * 120; // px per second
          dust.push({
            x: PAD + cx,
            y: PAD + cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 30,
            born: now,
            colour: Math.floor(Math.random() * colours.length),
          });
        }
      }
      // Re-encoding the mask is the costly part; about 30 times a second is plenty for the eye.
      if (now - lastMask >= 32 || p >= 1) {
        maskStyle(mask.toDataURL());
        lastMask = now;
      }
    }

    ctx.clearRect(0, 0, width, height);
    for (let k = dust.length - 1; k >= 0; k--) {
      const d = dust[k];
      const age = (now - d.born) / DUST_MS;
      if (age >= 1) {
        dust.splice(k, 1);
        continue;
      }
      const s = cell * (1 - age * 0.6);
      ctx.globalAlpha = 1 - age;
      ctx.fillStyle = colours[d.colour];
      ctx.fillRect(d.x + d.vx * age * (DUST_MS / 1000), d.y + d.vy * age * (DUST_MS / 1000), s, s);
    }
    ctx.globalAlpha = 1;

    if (p >= 1 && !gone) {
      gone = true;
      onGone();
      // The caller hides the element now; drop the mask so it comes back whole if it is shown again.
      requestAnimationFrame(clearMask);
    }
    if (gone && dust.length === 0) {
      canvas.remove();
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    if (cancelled) return;
    cancelled = true;
    cancelAnimationFrame(raf);
    canvas.remove();
    clearMask();
  };
}
