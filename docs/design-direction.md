# Design direction

Minimal, after Apple's product pages. No pictures on the page: type, white space and one accent.

## Palette

| Role | Value |
| --- | --- |
| ground | `#ffffff` |
| alternate sections, footer | `#f5f5f7` |
| ink | `#1d1d1f` |
| secondary text | `#6e6e73` |
| accent | `#f23aa0` (pink from the "HOW" cover) on the wordmark, pill buttons and text links |

No gradients, no shadows, no borders. Sections alternate white and `#f5f5f7`.

## Type

- System SF Pro (`-apple-system`), Inter as the fallback elsewhere. Headings 600, slightly tight tracking.
- Pinyon Script only for the `prodain` wordmark and the beat title in the player.
- Sizes are tokens in `src/app/globals.css`: small, body, lead, head, display.

## Layout

No top bar. Flow: `/` start screen with only the name "Ain" in pink script and a VHS feel (faint
scanlines, a pink tracking bar rolling through on hover; no shake, no colour ghosts); click goes to `/browse`, two
VHS cards (Beats, Loops); those lead to `/beats` and `/loops`, grids of monthly pack cards; a pack opens
at `/beats/<month-year>` with the cover loading like a tape. Inner pages have a pink back link.
The site shows the name "Ain" only, never "prodain".

## Motion

Elements with class `enter` rise 24px and fade in when they mount (so also on client navigation),
staggered with `--i`.
Off under `prefers-reduced-motion`; nothing is hidden without JavaScript.
