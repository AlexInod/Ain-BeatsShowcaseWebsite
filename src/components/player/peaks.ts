// Loudness of an audio file over time, for drawing its waveform. The file is fetched and decoded in
// the browser; finished results are kept for the rest of the visit, so going back to a beat is
// instant. The work can be cancelled, so skipping through beats does not pile up downloads.

const PEAKS = 240;
// Decoding at a low sample rate is plenty for a picture of the loudness and takes a fraction of
// the memory of full-quality audio (a 3-minute stereo beat: about 3 MB instead of 65 MB).
const SAMPLE_RATE = 8000;
const done = new Map<string, number[]>();

async function compute(url: string, signal: AbortSignal): Promise<number[]> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Could not load ${url}`);
  const data = await res.arrayBuffer();
  signal.throwIfAborted();
  // An offline context decodes without touching the sound output; its rate sets the decode rate.
  const ctx = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const audio = await ctx.decodeAudioData(data);
  signal.throwIfAborted();

  const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
  const size = Math.max(1, Math.floor(audio.length / PEAKS));
  const peaks: number[] = [];
  for (let p = 0; p < PEAKS; p++) {
    // Average loudness (RMS) of this slice; it follows the music better than the single loudest
    // sample, which hits the ceiling almost everywhere in a mastered beat.
    let sum = 0;
    let n = 0;
    const start = p * size;
    for (let i = start; i < start + size; i++) {
      for (const ch of channels) {
        sum += ch[i] * ch[i];
        n++;
      }
    }
    peaks.push(Math.sqrt(sum / Math.max(1, n)));
  }
  // Mastered beats are loud almost everywhere, so plain values look like a solid block. Stretch the
  // range between the quietest and loudest moments so the shape of the beat shows.
  const top = Math.max(...peaks, 0.0001);
  const sorted = [...peaks].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.05)] * 0.85;
  return peaks.map((v) => Math.max(0.12, Math.min(1, (v - floor) / (top - floor || 1))));
}

/** Values between 0 and 1 for the file at `url` (already encoded for the browser). */
export async function getPeaks(url: string, signal: AbortSignal): Promise<number[]> {
  const known = done.get(url);
  if (known) return known;
  const peaks = await compute(url, signal);
  done.set(url, peaks);
  return peaks;
}
