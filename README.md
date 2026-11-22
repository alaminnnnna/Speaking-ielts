# Alaminnna · IELTS Speaking Studio

A full-featured IELTS Speaking Practice Platform & Band 6 → Band 8 Vocabulary Studio designed for Bangladeshi learners, built by **Al A Min (Alaminnna)**.

## Features

- **1,108 Real IELTS Speaking Questions**:
  - **Part 1**: 51 everyday topics (382 questions)
  - **Part 2**: 8 cue card categories (141 cue cards) with dedicated 1-minute Prep & 2-minute Speak circular timers and scratchpad
  - **Part 3**: 67 abstract discussion topics (585 questions) built on PEEL structure
  - **11–14 Minute Mock Test**: Full exam flow from Part 1 → Part 2 → linked Part 3 → self-rating summary
- **400 Band 6 → Band 8 Vocabulary Upgrades**:
  - 14 core IELTS topics (280 words verbatim with Bengali meanings)
  - 10 speaking-focused categories (120 discourse markers, openers, Band 8 idioms, and natural connectors)
  - Browse, 3D Flashcards (`Again` / `Got It`), 10-question Quiz, and forgiving Type-It recall modes
- **Voice Studio & Personalization**:
  - `MediaRecorder` audio capture + playback, optional live `SpeechRecognition` transcript, WPM & filler checks, and instant Band 8 upgrade hints
  - Web Speech (`en-GB`) model answer playback with speed controls (`0.85x`, `1x`, `1.15x`) and Sentence Shadowing mode
  - **Make It Mine** inline bracket customization and local notes
  - `Cmd/Ctrl + K` unified Command Palette search (`cmdk` + `fuse.js`)
  - Local-first Zustand persistence with JSON Export / Import backup

## Scripts

```bash
npm install
npm run dev              # Start Vite dev server on port 3000
npm run build            # Production Vite bundle -> dist/
npm run lint             # Strict TypeScript check (tsc --noEmit)
npm run validate-data    # Validate all JSON datasets against Zod schemas
npm run fetch-questions  # Verify parsed question source totals
npm test                 # Run unit & data integrity tests via node:test
```

## Adding More Model Answers

Each speaking question/card uses `status: "ready" | "pending"`. Pending questions still support Structure prompts, Voice Recording, TTS prompt playback, and Make It Mine notes. To mark more questions `"ready"`, merge batches with `registerSpeakingData(datasets, batch)` (from `src/lib/utils.ts`) into `src/data/part1.json`, `part2.json`, or `part3.json` and run `npm run validate-data`.

## Deploy

Run `npm run build` and deploy the static `dist/` folder to Vercel or any static host (with SPA fallback to `index.html`).

---

Built by **Al A Min (Alaminnna)** · [Website](https://alaminnna.ami.bd) · [GitHub](https://github.com/alaminnna) · [YouTube](https://youtube.com/@alaminnna)
