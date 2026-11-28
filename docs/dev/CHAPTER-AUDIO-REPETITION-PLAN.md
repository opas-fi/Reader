# Direct chapter-audio repetition plan

Status: standalone POC implemented; user listening acceptance pending. Main-app integration is not started. Updated 2026-11-17. This supersedes waveform-transfer candidates for the next experiment. No app playback change is authorized by this plan update alone.

## Decision and scope

Use the downloaded chapter recording with its own downloaded chapter timestamps directly. No waveform-derived offsets, timestamp translation to separate verse MP3s, inferred repetitions or invented word boundaries. Start in audio-review.html and verse-actions-preview.html. Keep the app's existing verse-MP3 playback and V0.41 snapshot unchanged until review passes and the user authorizes app integration.

Mishari 2:17 has explicit repeated word entries 10–12 in the chapter source: test those entries unchanged. Sudais 2:17 does not: retain the original data and label the missing repetition information in the review tools. Do not claim the chapter source fixes Sudais and do not copy Mishari's intervals. The previous Mishari waveform-transfer candidate will be disabled/withdrawn from active page generation when implementing this direct-source experiment; preserve its evidence outside the app as historical material.

## Metadata contract: archive full originals, publish a small projection

We do not need every downloaded property in browser playback. Preserve the complete original response and receipt, byte-for-byte, outside public. Generate a separate versioned runtime document with this minimum contract:

| Field | Purpose |
|---|---|
| schemaVersion, kind=chapter-audio | Explicit version and clock/source type |
| reciterId, chapterId | Prevent cross-reciter/chapter mixing |
| audioUrl, format | Exact matching chapter recording; MP3 validation |
| duration | Chapter duration in the provider's original unit (ms), checked against decoded media |
| verseTimings[].verseKey | Verse identity and UI selection |
| verseTimings[].timestampFrom, timestampTo | Original chapter-relative playback boundaries, milliseconds |
| verseTimings[].segments | Exact ordered provider arrays [wordPosition, startMs, endMs], including repeated positions |
| source.endpoint, fetchedAt, rawSha256 | Traceability to the complete archived response |
| validation reference/status | Flag malformed/ambiguous source entries without inventing replacements |

The browser does not need HTTP wrappers, duplicated raw responses, pagination, audio record id, file_size, or per-verse duration. Keep those properties in the original archive. Do not derive end boundaries from duration: the downloaded Sudais 2:17 duration and timestamp difference already disagree. Retain published source numbers exactly; use explicit unit names/documentation.

Extraction is projection only. Preserve each segment's values and order: no sorting by word position, merging, deduplication or monotonic-word requirement. Repetitions advance in time while word numbers may move backwards. Verify exact equality between each extracted timing array and its original source. Keep Arabic text/position lookup from existing word metadata rather than duplicating it for every reciter; validate each referenced word position.

Malformed source segments remain in the immutable original and validation evidence. Reject or quarantine the affected timing entry; never silently drop bad segments or publish a partial dataset as complete. Audio playback without word highlighting is possible only when its verse bounds and recording identity are valid. Otherwise retain the known existing verse path and record the failed chapter-source acceptance in development diagnostics; never mix the two clocks.

## Phase 1 — preserve and validate

1. Copy complete chapter response/timing datasets to a new, clearly named directory under D:/Holy-Reader/archive; generate a SHA-256 manifest and verify all copies before any relocation/removal. Never overwrite existing archives or V0.41.
2. Inventory the source pair for both reciters: API endpoint, reciter/chapter, exact returned chapter MP3 URL, original response hash, and recording receipt/hash when downloaded. A matching filename or reciter name alone is insufficient evidence of recording identity.
3. Implement the projection/validator as an optional workspace tool first. Check finite timestamps, positive intervals, valid word positions, units, verse coverage and chronology. Word positions may repeat/decrease. Cross-verse overlap, missing endpoints and malformed segments are separate audit failures, not auto-correction opportunities.
4. Retain public originals until scripts, import paths, manifests and regression tests have migrated and passed. Archive placement alone is not permission to delete their current consumers' inputs. Do not remove the current ayah-audio data or local verse MP3s.

## Phase 2 — direct-source experiment in both HTML pages

1. Add an explicit source selector: existing Verse MP3 + verse timings versus Chapter MP3 + original chapter timings. Bind media URL, clock type and timings as one indivisible source pair.
2. In chapter mode, use the chapter clock directly and seek to source timestamps. Pin the selected verse so a neighbouring overlapping timestamp cannot change verse identity. End selected-verse playback at its validated boundary. Continuous playback advances only through the allowed range; Page-mode acceptance later must stop at the page boundary.
3. Audit early/late word segments against verse boundaries. For example, Mishari 2:17's first word begins 85 ms before timestampFrom. Define and test a playback envelope from the supplied boundaries/segments so no supplied first-word interval is silently cut; do not mutate timestamps or apply a blanket offset. Conflicts with adjacent verses must be surfaced and resolved by source validation/listening before enabling that case.
4. Preserve word/group listening: select each explicit occurrence, seek to its original chapter timestamp, stop at its original end, and prevent single-word listening from triggering continuous next-verse play.
5. For unavailable repetition data, use only the original supplied segments. Display that limitation in the developer reviewer; do not fabricate repeat highlights.
6. Do not add an extra Basmala recording on top of a chapter source containing it. Verify chapters 1 and 9 and mid-Surah selection separately.
7. Preloading is source-specific. Verse mode keeps its existing next-two-verse pool. Chapter mode reuses its chapter media/buffer rather than requesting two additional whole-Surah files. Check HTTP Range support and source size; large chapter MP3s can cost more bandwidth, and native buffering is browser controlled.
8. Keep source/version-specific saved listening observations so approval of a chapter source does not certify a verse MP3, waveform-derived candidate or another reciter.

## Phase 3 — required verification and listening

Automated checks:
- Projection preserves every provider segment, repeated position and timestamp exactly; full raw response hashes remain stable; unused fields are excluded only from the projection.
- Source identity rejects mismatched recording/reciter/chapter/clock; stale loads and navigation cannot restore old audio.
- Mishari 2:17 follows 10 → 11 → 12 → 10 → 11 → 12. Sudais gets no inferred repetitions.
- First/last word, gaps, repeated occurrences, shared/untimed words, exclusive stop boundaries, playback rate and selected-verse pinning.
- Seek/play/pause/resume/restart, single/continuous playback, chapter transitions and cancellation; unchanged volume.
- Local chapter audio preferred only when verified against its own chapter receipt; independent verse local-first regression for 112–114.
- Chapter buffering does not instantiate the next-two verse pool or preload multiple large chapter files; existing verse preloading continues to pass.
- HTML source selector, word playback, follow-scroll, all-Surah selectors, saved result identities and original-provider comparison.

Manual acceptance on both pages and both reciters: Mishari 2:17 repeated phrase, Sudais 2:17 known missing repeat information, selected middle verses in Surah 1, Surahs 37:130 and 60:11–13, and first/last verses of 112–114. Verify real source URL, seek result and audible boundaries. Check desktop and real Safari/iPhone playback/scroll behavior. Structural tests and 100% coverage cannot certify audible synchronization or browser seek precision.

Gate: do not integrate into the main app until these review checks pass and the user accepts the direct-source proof of concept. A failure in 37/60 or absent repetition metadata is a documented source limitation, not a reason to add guessed timing.

## Phase 4 — guarded app integration after acceptance

1. Make a new, hash-verified source backup including test suites and supported tools; keep V0.41 unchanged.
2. Add a separate chapter-source adapter with explicit source type and clock semantics. Leave the existing verse adapter intact. Choose and document the intended scope (chapter reading mode, page mode, or only validated cases) after POC results; do not silently switch sources per timestamp.
3. Keep selected verse/page range authoritative, independent of word timing; reuse seek-generation cancellation and volume behavior. Integrate local chapter-source manifests separately from verse manifests.
4. Run focused adapter/UI tests, full strict coverage, full browser suite, build and the earlier problematic-source regression checks. Update any tests only when behavior deliberately changes, never to hide a failure.
5. Repeat audible/mobile acceptance in the app, then update user/dev docs, download/deployment commands, release status and todos. Only then remove migrated legacy public inputs after verified archival and consumer checks.

## Next concrete step

Test the delivered direct-source selector in both HTML pages and record user listening results. Do not apply the current waveform-transfer candidate to the app. Implementation and acceptance results must be recorded separately from this plan.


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


Validation refinement: provider chapter duration is sometimes rounded down (e.g. 112: 13,000 ms declared, last verse ends at 13,350 ms). Preserve the declared value, flag the discrepancy, and check actual HTML media duration before playback. This is not a timestamp correction. The final quarantine/highlight-unsafe count is 122, not the provisional count before this refinement. Adjacent-word overlaps and malformed segments remain flagged. Native early-ended events also cannot advance to another verse before its supplied endpoint.


## Direct chapter-source prototype — 2026-11-17

Delivered only in audio-review.html and verse-actions-preview.html. New npm run test:chapter-review passes exact source-array checks for 228 chapter documents / 12,472 verse entries and DOM playback tests for both pages; existing reviewer/preview checks and production build pass. 122 source entries are structurally unsafe: 40 withheld playback ranges and 82 disabled word-highlighting entries. These are validation findings, not audible failure counts. Provider duration rounding is retained and checked against actual loaded media duration. Waveform-transfer candidates are inactive. Full original metadata copied and hash verified under archive/chapter-metadata-direct-review-2026-11-17 (456 files); current public copies retained for dependencies. Main reader playback/public timing data remain unchanged. User listening and intended-device acceptance of both pages are required before app adapter development.


## Highlight hold clarification — 2026-11-20

User accepts a word highlight remaining while the supplied word interval continues until the following word. This does not authorize pausing the audio, modifying timestamps or inferring missing repetitions. The current renderer selects the interval containing the audio clock. A long interval naturally holds a highlight; untimed gaps currently clear it. Holding through a true gap would be a separate visual presentation policy and would not make that gap a downloaded word/repetition interval. No audio/timing code was changed with the colour-palette update. Published verse metadata was reverified against the raw archive for all 12,472 pairs.
