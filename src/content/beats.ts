export type BeatKind = "beat" | "loop";

export type Beat = {
  /** Used as the React key. Lowercase, no spaces. */
  slug: string;
  title: string;
  kind: BeatKind;
  bpm?: number;
  /** e.g. "F min", "A maj" */
  key?: string;
  /** Path under /public, e.g. "/beats/how.mp3". Leave out until the preview exists. */
  src?: string;
  /** ISO date. Decides which monthly pack the beat lands in. */
  released: string;
};

// Add a beat or a loop: drop the audio in public/beats/ and add an entry here.
// It lands in the pack for its kind and release month automatically.
// Release dates below are the files' last-modified dates; change them to the real ones.
export const beats: Beat[] = [
  { slug: "makebelieve", title: "makebelieve", kind: "beat", bpm: 155, key: "B maj", src: "/beats/@ain-makebelieve-155-bmaj.mp3", released: "2026-09-08" },
  { slug: "heartcore", title: "heartcore", kind: "beat", bpm: 150, key: "Db maj", src: "/beats/@ain-heartcore-150-dbmaj.mp3", released: "2026-09-01" },
  { slug: "headlights", title: "headlights", kind: "beat", bpm: 160, key: "F# maj", src: "/beats/@ain-headlights-160-f#maj.mp3", released: "2026-08-28" },
  { slug: "dxultra", title: "dxultra", kind: "beat", bpm: 160, key: "Eb min", src: "/beats/@ain-dxultra-160-ebmin.mp3", released: "2026-07-06" },
  { slug: "finallove", title: "finallove", kind: "beat", bpm: 141, key: "G maj", src: "/beats/@ain-finallove-141-gmaj.mp3", released: "2026-04-13" },
  { slug: "plates", title: "plates", kind: "beat", bpm: 155, key: "Eb maj", src: "/beats/@ain-plates-155-ebmaj.mp3", released: "2026-09-15" },
  { slug: "rot", title: "rot", kind: "beat", bpm: 154, key: "C maj", src: "/beats/@ain-rot-154-cmaj.mp3", released: "2026-07-05" },
  { slug: "heavyrain", title: "heavyrain", kind: "beat", bpm: 160, key: "Ab min", src: "/beats/@ain-heavyrain-160-abmin.mp3", released: "2026-07-04" },
  { slug: "flowrs", title: "flowrs", kind: "beat", bpm: 147, key: "D# maj", src: "/beats/@ain-flowrs-147-d#maj.mp3", released: "2026-06-02" },

  // Loops
  { slug: "100hzrain-loop", title: "100hzrain", kind: "loop", bpm: 150, key: "B maj", src: "/beats/(loop)@ain-100hzrain-150-bmaj.mp3", released: "2026-10-18" },
  { slug: "maximizer-loop", title: "maximizer", kind: "loop", bpm: 152, key: "E maj", src: "/beats/(loop)@ain-maximizer-152-emaj.mp3", released: "2026-10-16" },
  { slug: "silent-loop", title: "silent (w/ khovy)", kind: "loop", bpm: 140, key: "E maj", src: "/beats/(loop)@ain khovy-140-silent-emaj.mp3", released: "2026-10-11" },
  { slug: "colors-loop", title: "colors", kind: "loop", bpm: 150, key: "E maj", src: "/beats/(loop)@ain-colors-150-emaj.mp3", released: "2026-10-10" },
  { slug: "moment-loop", title: "moment", kind: "loop", bpm: 147, key: "Eb maj", src: "/beats/(loop)@ain-moment-147-ebmaj.mp3", released: "2026-09-20" },
  { slug: "overclocked-loop", title: "overclocked", kind: "loop", bpm: 155, key: "Eb maj", src: "/beats/(loop)@ain-overclocked-155-ebmaj.mp3", released: "2026-09-16" },
  { slug: "plates-loop", title: "plates", kind: "loop", bpm: 155, key: "Eb maj", src: "/beats/(loop)@ain-plates-155-ebmaj.mp3", released: "2026-09-01" },
  { slug: "heartcore-loop", title: "heartcore", kind: "loop", bpm: 150, key: "A maj", src: "/beats/(loop)@ain-heartcore-150-amaj.mp3", released: "2026-09-01" },
];

// Pack covers. Drop a square image in public/covers/ and map the pack to it,
// e.g. "beats/october-2026": "/covers/beats-october-2026.jpg".
// Packs without a cover show a plain dark cover.
export const covers: Record<string, string> = {};

// Empty monthly packs to show, e.g. to announce a month before its files are in. None for now.
export const emptyPacks: { kind: BeatKind; month: string }[] = [];

export type Pack = {
  /** e.g. "october-2026" */
  slug: string;
  kind: BeatKind;
  /** e.g. "October 2026" */
  label: string;
  /** e.g. "AIN OCTOBER BEATS 2026" */
  title: string;
  /** e.g. "/beats/october-2026" */
  href: string;
  cover?: string;
  tracks: Beat[];
  /** Date of the newest track, used to sort packs. */
  latest: string;
};

const kindPath = (kind: BeatKind) => (kind === "beat" ? "beats" : "loops");

/** Monthly packs, newest first. Without a kind, every pack of both kinds. */
export function getPacks(kind?: BeatKind): Pack[] {
  const groups = new Map<string, Beat[]>();
  for (const e of emptyPacks) {
    if (!kind || e.kind === kind) groups.set(`${e.kind}|${e.month}`, []);
  }
  for (const beat of beats) {
    if (kind && beat.kind !== kind) continue;
    const id = `${beat.kind}|${beat.released.slice(0, 7)}`;
    groups.set(id, [...(groups.get(id) ?? []), beat]);
  }

  return [...groups]
    .map(([id, items]) => {
      const [k, ym] = id.split("|") as [BeatKind, string];
      const [year, month] = ym.split("-").map(Number);
      const monthName = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
        month: "long",
        timeZone: "UTC",
      });
      const slug = `${monthName.toLowerCase()}-${year}`;
      const path = kindPath(k);
      const tracks = [...items].sort((a, b) => a.released.localeCompare(b.released));
      return {
        slug,
        kind: k,
        label: `${monthName} ${year}`,
        title: `AIN ${monthName.toUpperCase()} ${path.toUpperCase()} ${year}`,
        href: `/${path}/${slug}`,
        cover: covers[`${path}/${slug}`],
        tracks,
        latest: tracks.length > 0 ? tracks[tracks.length - 1].released : `${ym}-01`,
      };
    })
    .sort((a, b) => b.latest.localeCompare(a.latest));
}

/** The slug of the pack that holds everything of one kind, whatever the month. */
export const ALL = "all";

/** Every beat (or every loop) in one pack, newest first. Null when there are no packs at all. */
export function getAllPack(kind: BeatKind): Pack | null {
  if (getPacks(kind).length === 0) return null;
  const path = kindPath(kind);
  const tracks = beats.filter((b) => b.kind === kind).sort((a, b) => b.released.localeCompare(a.released));
  return {
    slug: ALL,
    kind,
    label: `All ${path}`,
    title: `AIN ALL ${path.toUpperCase()}`,
    href: `/${path}/${ALL}`,
    cover: covers[`${path}/${ALL}`],
    tracks,
    latest: tracks[0]?.released ?? "",
  };
}

export function findPack(kind: BeatKind, slug: string): Pack | undefined {
  if (slug === ALL) return getAllPack(kind) ?? undefined;
  return getPacks(kind).find((p) => p.slug === slug);
}

/** "Oct 18" */
export function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** "HOW [160 BPM, F min]", or just the title when BPM and key are unknown. */
export function trackName(beat: Beat): string {
  const details = [beat.bpm && `${beat.bpm} BPM`, beat.key].filter(Boolean).join(", ");
  return details ? `${beat.title} [${details}]` : beat.title;
}
