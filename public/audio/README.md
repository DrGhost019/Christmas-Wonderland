# 🎵 Audio Assets — Christmas Wonderland

Audio binaries (`*.mp3`, `*.wav`, `*.ogg`, `*.m4a`) inside this folder are excluded from Git via `.gitignore` so the repository stays lightweight, while remaining available locally for `npm run build` and `npm run deploy` (Cloudflare Workers Static Assets).

## Folder Structure

- `public/audio/ambient/`  
  Calm, cozy, instrumental/ambient Christmas tracks played during normal exploration (`PRE_CHRISTMAS`, `GIFT_OPENING`, `CLOSED`, `ENDED`).

- `public/audio/celebration/`  
  Upbeat festive tracks played during the **December 25 Christmas Celebration** (`CHRISTMAS_CELEBRATION`).

## Asset Guidelines

- **Format:** Compressed `.mp3` (recommended 96–128 kbps, under 6 MB per file — Cloudflare Workers Assets enforces a 25 MiB per-file ceiling).
- **Licensing:** Only original, AI-generated royalty-free, public-domain, or properly licensed compositions.
- **Registration:** Whenever tracks are added or renamed, update the track lists in `src/lib/constants/audioTracks.ts`.
