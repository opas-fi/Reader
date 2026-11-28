# Repeated-word highlighting review — Mishari 2:17

The current paired verse MP3 endpoint returns 17 intervals. Its word 12 interval is 12,190–16,140 ms, covering both the first occurrence and a repeated phrase. The preserved chapter source records words 10, 11, 12 twice. The renderer already accepts repeated word positions; the missing occurrences are in the verse source metadata, not an advancing-index restriction.

The review-only candidate replaces that one long interval with 12 → 10 → 11 → 12, preserving its outer bounds. Other verse intervals, raw downloads and all main-app published timings remain unchanged. The candidate is keyed by reciter, verse, exact provider URL and compact source SHA-256; unexpected source changes reject it. Its expected verse MP3 SHA-256 and waveform evidence are retained in workspace/quran-reader-tools/scripts/review-timing-candidates.json.

The chapter/verse decoded PCM tracks match at chapterTime = verseTime + 208,483.25 ms. Four windows correlate above 0.997. Only repeated boundaries from that aligned recording are transferred, rather than applying the old chapter clock to every verse. Candidate boundaries still need listening acceptance; waveform identity does not certify linguistic boundaries.

## Listen before app adoption

1. Open docs/examples/audio-review.html or verse-actions-preview.html; select Mishari, Surah 2, verse 17.
2. Leave Review timing candidate checked. Around 13.65–16.14 seconds, highlighting returns to words 10–12.
3. Uncheck to compare the original provider behavior: word 12 remains active throughout the repetition. Toggling resets playback.
4. In the audio reviewer, click an Arabic word to play its first supplied interval. Below it choose another occurrence for a repeated word. Interval rows also offer Play word / Play group. A shared interval cannot isolate its individual words; it is labelled and played as a group. Untimed words are disabled.
5. Clips stop at the supplied endpoint, including with Continuous enabled. Foreground verse play and navigation cancel pending clips. Browser scheduling is best effort, not sample-accurate audio editing. No padding or artificial word splits are added.
6. Save/export observations. Candidate and original-provider listening results have distinct keys so accepting one cannot certify the other.

## Checks

From quran-reader:

```powershell
npm run review:audio:ayah
npm run test:ayah-review
npm run test:verse-actions-preview
npm run check:audio:ayah
node ../workspace/quran-reader-tools/scripts/check-repeat-alignment-2-17.mjs
```

The last command needs cached evidence in workspace/quran-reader-artifacts/reports/repeated-words-2-17: verse.mp3, verse.f32, chapter-207s.f32. PCM is mono 8 kHz float32 LE, decoded using .tools/ffmpeg/ffmpeg.exe. The chapter input is an HTTP Range prefix (bytes 0–4,999,999) of the evidence chapter URL, decoded from second 207 for 25 seconds; the verse input is the exact candidate MP3 URL. These files are diagnostic and remain outside the app/public data. ALIGNMENT-CHECK.json reproduces the correlations and verifies the MP3 hash.

Future repeated-phrase candidates require source identity, recording alignment, actual repeated intervals and listening. Do not fill silent gaps by holding or interpolating arbitrary word highlights. Do not automatically transfer timings between different recordings. Main-app adoption is deferred until this candidate is accepted.


## Why Quran.com handles this repeat — checked 2026-11-17

Comparison URL: https://quran.com/al-baqarah?startingVerse=17 (Mishari, verse 2:17).

We use the same provider ecosystem, but not the same audio/timing dataset as the chapter player in the inspected Quran.com production-branch source. Calling the chapter dataset merely “older” was misleading: a fresh request still returns its detailed repeated-word timings.

| Path | Audio and clock | Repeated phrase in 2:17 |
|---|---|---|
| Quran.com inspected player | Chapter MP3 and chapter-relative intervals | Chapter endpoint supplies words 10, 11, 12 twice; 20 segments total |
| Our current app | Individual verse MP3 and verse-relative intervals | Verse endpoint has 17 segments; word 12 spans 12,190–16,140 ms without separate repeat entries |
| Our review candidate only | Same individual verse MP3, with verified alignment evidence | Restores 12 → 10 → 11 → 12 inside that one original interval; audible acceptance pending |

The chapter response sequence is 1 … 9, 10, 11, 12, 10, 11, 12, 13 … 17. The verse response supplies only 1 … 17. This is a source-data difference, not evidence that our time lookup forbids backward word positions. Tests already demonstrate repeat highlighting when those intervals exist.

### Verified upstream source path

- [Player helper](https://github.com/quran/quran.com-frontend-next/blob/production/src/xstate/actors/audioPlayer/audioPlayerMachineHelper.ts): executeFetchReciter requests chapter audio with segments. Its active-word lookup selects an interval using the current clock, with no monotonic word-number restriction.
- [API request](https://github.com/quran/quran.com-frontend-next/blob/production/src/api.ts): getChapterAudioData loads the chapter audio response.
- [API path](https://github.com/quran/quran.com-frontend-next/blob/production/src/utils/apiPaths.ts): makeChapterAudioDataUrl selects the audio-files resource by reciter/chapter/segments.
- [Player source and seek](https://github.com/quran/quran.com-frontend-next/blob/production/src/xstate/actors/audioPlayer/audioPlayerMachine.ts): assigns the chapter audio URL and seeks to the verse's chapter timestamp.

These are production-branch source findings, not a captured live browser session or a confirmed deployed commit. The text fetch cannot verify playback, selected reciter or network requests in the user's browser. The code and freshly checked endpoint responses explain the reported difference; a live Network/currentSrc capture would close that last observational gap. No claim is made that every Quran.com playback mode uses this same path.

### Fresh endpoint evidence

- Chapter: https://api.qurancdn.com/api/qdc/audio/reciters/7/audio_files?chapter=2&segments=true
- Verse: https://api.qurancdn.com/api/v4/verses/by_key/2:17?audio=7&words=true&word_fields=text_uthmani
- Saved responses and SHA-256 receipts: workspace/quran-reader-artifacts/reports/repeated-words-2-17/QURANCOM-COMPARISON.json, chapter-live-response.json, verse-live-response.json.

Both calls returned HTTP 200 on 2026-11-17. The chapter response's repeated intervals agree with the preserved chapter timing file. The verse response still has the long interval. Therefore refreshing the same verse endpoint alone does not restore these missing repetitions.

### Decision

Document and preserve both original datasets. Keep the main app on its current verified verse-audio path while candidates are reviewed. Do not classify the chapter dataset as obsolete merely because our runtime changed. Any later chapter-player comparison must pair that chapter audio with its own metadata and retest 37/60 seeking, mobile behavior and playback boundaries. Any transfer to verse MP3s must verify recording identity/alignment per source; a constant offset from one verse/reciter is not a universal correction. Sudais remains uncorrected until independently investigated. No main-app timing change is included in this documentation update.


## Sudais decision — 2026-11-17

User identified words 10–12 of 2:17 and explicitly required: if repetition metadata is unavailable, do not use a correction. Neither downloaded Sudais chapter nor verse metadata explicitly enumerates the repeated phrase. The provisional chapter-timing comparison has therefore been withdrawn from active candidates. Both HTML pages retain original Sudais verse timings, show an explanatory review note, and disable the candidate control for that reciter/verse. No repetition is inferred from waveform alignment alone. The withdrawn evidence remains outside the app under workspace/quran-reader-artifacts/reports/repeated-words-2-17/sudais/WITHDRAWN-CANDIDATE.json for traceability; generators do not load it. Mishari’s independently sourced repeat candidate remains review-only. Main-app code/timings and V0.41 backup are unchanged. Regression tests assert original Sudais intervals remain identical and cannot be changed by the candidate switch.


## Current plan supersedes waveform transfer

User agreed to test matching chapter audio + original downloaded chapter timestamps directly, with no waveform conversion. Preserve complete originals in an external verified archive; extract only required playback fields, preserving segment arrays exactly. Start in both HTML pages, then gate app integration on regression tests and listening. See [the current plan](CHAPTER-AUDIO-REPETITION-PLAN.md). Historical waveform-candidate notes above are investigation history, not the selected integration method. This documentation update does not change page or app playback.


## Direct-source POC ready for listening — 2026-11-17

Both HTML pages now provide Playback source: Verse MP3 (the default for comparison) or Chapter MP3 + original metadata. Select the chapter option, then Mishari → Surah 2 → verse 17. Chapter playback uses the exact original MP3 URL and absolute source timestamps, including repeated words 10–12. The waveform-transfer candidate is withdrawn from active generation and preserved only in historical-timing-candidates.json. Sudais has no explicit repeat entries, so none are added. Arabic word/occurrence listening in audio-review uses the chosen recording clock and supplied boundaries. No extra Basmala clip is inserted in chapter mode; it uses only the selected chapter source.

The projection validates all 228 chapter sources / 12,472 reciter-verse entries and preserves every provider segment array exactly. It flags 122 entries as unsafe for playback or highlighting; this is a structural validation count, not a listening failure count. Details: workspace/quran-reader-artifacts/reports/chapter-review-validation.json. Malformed segments remain in raw/projection evidence, but unsafe highlights are disabled. Ambiguous playback ranges are withheld with disabled play controls. No guessed replacements or silent source switches.

Chapter mode streams the original chapter URL; it does not substitute local verse MP3s. It reuses a single chapter element/buffer across verse changes, and disables the next-two-verse preloader. Large chapter files may require more bandwidth; real browser seeking/buffering still needs listening acceptance. Verse mode retains verified local-first individual MP3 playback and next-two preloading.

A full verified metadata archive exists at D:/Holy-Reader/archive/chapter-metadata-direct-review-2026-11-17: 456 files, 29,220,890 bytes, with a SHA-256 manifest. Public originals remain until their consumers are migrated. App playback, published timing data and V0.41 are unchanged.

Run from quran-reader:

```powershell
npm run test:chapter-review
npm run test:ayah-review
npm run test:verse-actions-preview
npm run check:audio:ayah
```

The first command regenerates both pages and checks exact original metadata preservation plus both page UIs. Checks cover repeated highlights, word-boundary stopping, continuous source reuse, selected-verse pinning, canceled stale metadata seeks, source switching, Surah 1 middle-verse starts, 9 and 112–114 boundaries, and withholding unsafe 37/60 sources. Mocked media verifies logic, not audible seek precision or actual network buffering.

User acceptance still required: listen to the repeated phrase in Mishari 2:17 in both pages; check original Sudais behavior without expecting missing repeats to appear; test seek/pause/continuous play and word occurrences on intended devices. If any source is withheld, record it rather than editing its timestamps. App development starts only after the user tests and accepts the pages.
