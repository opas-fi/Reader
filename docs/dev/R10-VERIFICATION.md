> Current checkpoint (22 November 2026): preload regressions are accepted in the 778-unit / 298-browser baseline. Dated real-media captures for reciters 3 and 7 at 112:2 are retained in reports/audio-handoff. Audible local/provider acceptance remains open; no gapless guarantee is claimed. Earlier pending browser counts below are historical. See [final acceptance](FINAL-ACCEPTANCE.md).

> Current evidence: full browser 192/192 and unit 592/592 passed; all source hashes matched before R11. Real local 112:2–4 captures passed for both reciters: Sudais 58.1–69.5ms, Mishari 76.1–105.8ms ended-to-playing; each file completed one HTTP 206 response, with warm media cleared at end. Reports: workspace/quran-reader-artifacts/reports/audio-handoff. These are not audible-gap/provider/Safari acceptance; R10 stays pending that evidence. Earlier pending browser notes below are historical.

# R10 — bounded preload handoff

20 November 2026. Status: verification pending real browser/network/listening evidence.

## Measured lifecycle defect and bounded change

Before this fix, every AyahPlayback.start called cancel, which cleared both detached preload media elements. Native ended advanced through start, so the matching target and its next-file overlap were discarded. Two new regressions failed at that handoff: the warmed target source was already empty. This is a measured media-element lifecycle defect; it is not a measurement of downloaded bytes or audible delay.

Natural advance now uses an internal handoff path. It cancels old foreground work but retains the existing pool of at most two warm elements until the authoritative foreground main clip has metadata and its play promise succeeds. A Basmala prefix does not retire the target's warm file. Once main playback starts, the pool releases the old target, retains matching upcoming overlap without reloading it, and fills the next slot within the reading range.

The foreground element remains the same. No media element swapping, warm currentTime transfer, timestamp edits or inferred speech timings were introduced. Main URL selection and volume remain authoritative. Manual seek/single play, stop, navigation/reciter disposal, errors and preparation timeout clear speculative media as before. Late foreground completion cannot refill the pool after cancellation.

## Tests and limits

Seven new unit regressions cover warm target/overlap retention, one load for the overlapping element, Basmala-to-main retention, the two-file bound, time/volume preservation and cancellation by stop/error/manual selection/disposal/timeout. Existing speculative failure, stale pending request, local-first and playlist tests remain. A fixture correction makes foreground load/pause mocks instance-local; releasing a detached warm element therefore cannot fake a pause event on the foreground element.

Red evidence: workspace/quran-reader-artifacts/reports/r10-before.json. Focused evidence: r10-focused.json (24 cases before the additional five cancellation cases). Four browser regressions cover Chapter/Page in both projects, assert warm identity/load count, then navigate Home and require complete cleanup. They use simulated media and do not establish native buffering or audible gap size. Browser discovery passes; fresh execution pending.

## Real media measurement

Start the app in one terminal. In another terminal, from the app directory:

```powershell
npm run measure:audio:handoff -- --reciter 7 --chapter 112 --verse 2 --seconds 20
npm run measure:audio:handoff -- --reciter 3 --chapter 112 --verse 2 --seconds 20
```

The tool uses installed Playwright Chromium with real media decoding/network, a real Play click, natural file endings and no mocked clock or synthetic ended events. It records native readyState/buffered ranges, source assignments/events, MP3 requests/completed sizes/timings and observed ended-to-playing intervals. It writes JSON under workspace/quran-reader-artifacts/reports/audio-handoff. The default URL is http://127.0.0.1:5173; pass --url for another running candidate. It does not start a server. --help explains options; capture lasts 5–60 seconds after playback starts.

For provider delivery, use chapter 1 verse 2 instead; these files are not in the installed 112–114 local pilot. Run each reciter separately. This contacts the selected audio provider through the app. Keep the raw reports for comparison against later candidates. Request timing/size fields and browser buffering are evidence to interpret, not an offline/cache guarantee; CORS, range requests and browser caching affect observations. No observed ended event means no measured handoff interval in that capture.

This headless measurement cannot certify audible smoothness or Safari. Listen separately to natural advancement for both reciters, including a Basmala boundary, and record device/browser/version. Browser preload=auto remains a hint; this policy retains useful work without promising gapless playback. This environment cannot launch browser processes (spawn EPERM), so no real-media numbers are claimed here.

## Run verification

```powershell
npm run test:e2e -- --workers=1 --grep "Preload handoff"
npm run verify:release
```

The preceding candidate passed all 188 browser cases with all 177 source fingerprints matched; see r09-browser-188-passed.json and r09-verification.json. Those results do not certify the current R10 change. R10 remains pending until current browser and actual media evidence are recorded.

Full unit verification: **592 tests / 68 files passed**, strict **100% coverage** across 66 runtime modules (1665 statements, 1321 branches, 497 functions, 1343 lines). Production build passes. Full report: `workspace/quran-reader-artifacts/reports/r10-unit.json`. Current source/config/test/measurement fingerprints: `r10-verification.json` alongside the unit report. Measurement CLI syntax/help passes; actual capture remains pending.

## Measurement server prerequisite

Wait for `npm run verify:release` to finish before starting these measurements. Verification owns a temporary production-preview server on port 4173; it is separate from the measurement tool’s default port 5173 and may stop when verification exits.

In terminal A, from the app directory:

```powershell
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Keep it running. In terminal B:

```powershell
npm run measure:audio:handoff -- --reciter 7
npm run measure:audio:handoff -- --reciter 3
```

Run the measurements sequentially. The explicit host avoids a localhost/IPv6 binding mismatch. If another server is already running at a different address, pass its exact `--url`; do not assume the temporary verification server is still available. Connection refusal means the app URL could not be reached before playback, not a reciter or timing failure. The tool now performs a bounded HTTP preflight and prints these startup instructions instead of a raw browser-navigation stack. Syntax check and an unavailable-port regression check passed; no playback measurement was claimed.
