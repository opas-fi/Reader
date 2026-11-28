# N01 — verse continuity between reading modes

Status: **Implemented; browser acceptance pending.** No audio timing/source/preload behavior is intentionally changed.

Page URLs now support an optional canonical anchor: /page/604?verse=113:3. The value identifies both Surah and verse because one page can span several Surahs. Accept only one canonical anchor whose verse belongs to the requested page. Absent, duplicate, malformed and foreign anchors safely use the page start. Legacy Page URLs remain supported.

An anchored Page URL restores the reading verse and brings it into the inner reading viewport after content loads. Verse tools stay closed until an explicit verse-number click; restoring a location is separate from opening actions. It does not start audio or mark a word as playing. Mode navigation prefers an explicit selection, then the playback position, then the validated route anchor/page start. Closing verse tools clears the explicit selection. Desktop/footer and mobile/Settings mode links use the same Page position. Chapter mode links use its selected verse on both desktop and mobile.

N02 saved resume and N03 persistent Page preferences remain separate work. This change does not claim that Home already remembers the verse.

## Regression coverage

- Canonical anchors for every one of the 6,236 verses across 604 pages.
- Invalid pages, absent/duplicate/malformed anchors, out-of-range and wrong-page verses; encoded colon and unrelated query parameters.
- Multi-Surah selection, selection versus playback precedence, closing selection, same-page query navigation and first/last Quran verses.
- One-time inner-viewport reveal and no repeat scrolling on word ticks.
- Mode-link route identity and desktop/mobile parity; no autoplay.
- Browser round trip from 113:3 through Page 604 to a deliberate selection in 114, plus safe invalid-anchor fallback.

Before-fix evidence: n01-before.txt in workspace/quran-reader-artifacts/reports. Three meaningful new/strengthened regressions failed before implementation; the existing fallback cases passed. Validation never changes metadata or derives new timing.

## Commands

From quran-reader:

```powershell
npm run test -- src/test/page-anchor-navigation.test.ts src/test/page-anchor.test.tsx src/test/reading-mode.test.tsx src/test/footer-playback.test.tsx --maxWorkers=1
npm run lint
npm run test:types
npm run test:coverage:100 -- --maxWorkers=1
npm run build
npm run verify:release
```

Full release verification owns a fresh production preview and records source/build identity; it includes the new browser cases. Browser discovery alone is not execution. Safari/device/audio and outstanding manual release gates remain separate.

## Final local verification

630/630 tests across 77 files pass; all 617 accepted R15 test identities remain with their multiplicity. Coverage is 100% across all 75 runtime modules: statements 1726/1726, branches 1369/1369, functions 519/519, lines 1389/1389. Thresholds and scope are unchanged. The desktop selected-versus-visible regression also failed before the footer fix (n01-footer-before.txt). Lint, strict types, production build, documentation checks and five documentation/identity tests pass.

Four new browser cases are discovered (218 total with the existing matrix). Actual production-browser execution was attempted and blocked by spawn EPERM; no browser pass is claimed. Run npm run verify:release for a fresh complete browser/source/build receipt. Source/public comparison with accepted R15 shows only MiniPlayer.tsx, ReadingModeSwitch.tsx, PageReader.tsx, pageNavigation.ts and page-reader.css changed outside tests/docs. All public assets and playback/timing/preload modules are unchanged. Exact source/build hashes are in n01-verification.json outside the app.

## Subsequent user acceptance

The user passed all 630 unit and 218 browser cases, with no browser skips/flakes. All recorded N01 source hashes matched before N02 changes. Accepted reports and release receipt are archived under n01-user-630-passed.json, n01-browser-218-passed.json and n01-verified-release.json. N01 is Done; this supersedes earlier pending notes.

## Quiet restore follow-up

The user reported an unwanted action panel on mode changes. Route anchors no longer initialize interactive tool selection; position/scroll/navigation remain intact. Updated regressions assert closed-on-restore and open-on-click. See [follow-up evidence](PAGE-ANCHOR-PANEL-FIX.md).
