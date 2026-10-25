# Ain

Beats and loops by Ain: melodic rage beats and melody loops. Next.js 16, TypeScript, plain CSS.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

## Add a beat or a loop

1. Drop the audio preview in `public/beats/` as an MP3 (320 kbps is plenty). WAV files are 3–4× larger
   and the waveform downloads the whole file, so keep WAV masters in `originals/` (not served, not in git).
2. Add an entry to `src/content/beats.ts` with its title, kind, BPM, key, `src` path and release date. Without `src` the row shows "Preview soon".
   It lands in the monthly pack for its kind (`/beats/october-2026`, `/loops/...`) automatically.
3. Pack cover: drop a square image in `public/covers/` and map it in `covers` in the same file,
   e.g. `"beats/october-2026": "/covers/beats-october-2026.jpg"`.

Everything printed about the producer (name, handle, email, place, claim) lives in `src/content/site.ts`.

## Where things are

- `src/app/` page shell, fonts, global tokens (`globals.css`)
- `src/components/` one component per section, each with its own CSS module
- `src/components/player/` the audio player and its context
