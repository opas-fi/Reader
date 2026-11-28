# Local review examples

- [audio-review.html](audio-review.html): all-Surah timing reviewer with word/occurrence listening, interval table, source diagnostics and separate saved listening observations.
- [verse-actions-preview.html](verse-actions-preview.html): all-Surah action prototype with verse selection, copying, timed highlighting and continuous/follow controls.
- [word-learning-1-1.json](word-learning-1-1.json): contextual learning example; whole-verse translations, word meanings intentionally unfilled.

## Current audio experiment

Both HTML pages have **Playback source** in the fixed player dock. Select **Chapter MP3 + original metadata**, then Mishari, Surah 2, verse 17. Original chapter timestamps include the repeated words 10–12. No waveform conversion is used. Sudais has no explicit repeat entries and none are inferred. The default Verse MP3 option preserves the current app strategy for comparison. The app itself is unchanged. Previous waveform candidates are historical and no longer active in these pages.

Chapter mode streams the exact chapter URL, reuses one recording and disables next-two-verse preload. Unsafe timing entries show validation notes and may disable highlighting or playback. In audio-review, click a word then choose its supplied occurrence; groups remain labelled as groups. Saved chapter/verse observations have distinct source identities. Export listening notes before moving a page.

```powershell
cd D:\Holy-Reader\quran-reader
npm run test:chapter-review
npm run test:ayah-review
npm run test:verse-actions-preview
Start-Process .\docs\examples\audio-review.html
Start-Process .\docs\examples\verse-actions-preview.html
```

Generators refresh matching copies here, in ../workspace/examples, and ../workspace/quran-reader-artifacts/reports. They need optional workspace tools and the raw archive at ../ayah-timing-data. These examples stay outside public and the normal dist build. Local verse-file URLs can be machine-specific; regenerate after restoring elsewhere. Browser-stored notes are separate from these files.

See [the app integration plan](../dev/CHAPTER-AUDIO-REPETITION-PLAN.md), [repetition investigation](../dev/REPEATED-WORD-REVIEW.md), and [learning proposal](../dev/CONTEXT-LEARNING.md). App development remains gated on listening acceptance of both HTML pages.
