# N07 — long-Surah highlighting measurement

Status: **Done — version-2 user traces reviewed; no runtime optimization justified.** Local launch remains restricted, but the completed user traces provide execution evidence. Earlier pending notes below are historical; see the accepted decision at the end.

Run from quran-reader, after other browser/release jobs finish:

```powershell
npm run test:highlighting-profile
npm run build
npm run profile:highlighting
npm run profile:highlighting -- --reflection fi
```

Each command builds an isolated, unminified React production profiling renderer into workspace/quran-reader-artifacts/reports/highlighting/<timestamp>/build. It does not replace dist, modify src/public, alter timing metadata or fake audio clocks. Instrumentation adds an App Profiler and counters at the ChapterPage/ChapterVerse render entry points only in that profiling build. The transform rejects missing/ambiguous source anchors. Eleven native tests validate instrumentation, aggregation and live-scroll guards. The normal release and test:all commands include these tests.

The runner owns a random-port preview, Chromium and isolated desktop (1280x800) and phone (390x844) contexts. Conditions: Surah 2, verse 17; Mishari (7); Finnish UI/translation; light default palette; maximum reader font; reflections off unless requested; 4x Chromium CPU throttle. All 286 cards must mount. Playback must actually advance and highlight a word before recording starts. Version 2 measures 20 seconds with three 250px wheel inputs after at most five seconds, spaced 250ms apart. Audio must be unpaused with an advancing clock before/after each wheel; stalled or ended playback rejects acceptance. Pass --seconds 10–60 or --reciter 3 to vary a recorded condition. Compare only equivalent conditions. Local MP3 availability/provider latency can differ between machines; actual source and final clock are recorded.

Reports retain source, accepted production artifact and isolated profiling artifact hashes, browser version, settings, raw commits/render entries, highlight mutations, requestAnimationFrame gaps, long tasks and scroll events. Each viewport has a Chromium timeline JSON and Playwright ZIP trace. Profiling must observe commits, ChapterPage renders and highlight changes; an empty measurement fails. The runner checks source and dist identity at the end. It closes its browser/server on completion or failure.

Review commit actualDuration and parent/card render counts against word transitions. Check whether inactive cards are needlessly rendered, inspect long tasks around active-word updates, and use the timeline to distinguish React work from layout, fonts, media/network waits and scrolling. Scroll event counts alone are not input latency proof; inspect wheel/animation/layout timing in the Chromium trace and the Playwright snapshots. Frame gaps and p95 are observations, not pass/fail thresholds. App Profiler timings include rendering work, not the entire DOM/layout/paint pipeline. This instrumented build has profiling overhead and no generated source maps; readable bundle/source snapshots are retained.

Do not optimize from source suspicion or a single slow outlier. If work is material and reproducible, capture the baseline first, then make a small isolated playlist/subscription/memoization change and compare equivalent traces. Preserve all timing clocks/data, repeated-word policy, local-first source selection, preload, Basmala, route/selection ownership, scroll-follow and existing test identities. Re-run unit coverage, relevant browser regressions and full release verification after runtime changes. No virtualization is authorized by this measurement.

N06 evidence remains accepted: 736 unit / 268 browser tests and 126 mobile scenarios with zero audit errors. N07 remains open until these traces justify an optimization or a documented no-change decision. Physical Safari/device, audible and deployment checks remain separate.

## Initial user measurements (22 November 2026)

Reports 2026-11-22T10-07-27-318Z (reflections off) and 2026-11-22T10-09-08-234Z (Finnish reflections) completed both desktop and phone, Chromium 158.0.8127.18, 4x CPU throttle. Source/dist preservation checks passed and production hashes match current dist. Across four samples: 28–29 ChapterPage renders, 25–29 verse renders, only verse 2:17 rendered; the other 285 mounted cards did not re-render. App commit p95 was 16.4–19.1ms, maximum 26.0–39.6ms. No long tasks were observed by the observer. Frame gaps still reached 216.6–250ms; these measurements do not establish uniformly smooth rendering or physical-device performance. Timeline Layout events reached 18.1ms in the sampled captures. No broad-card rendering defect justifies a runtime memoization/playlist change from these traces.

Measurement limitation discovered during trace review: the runner issued its wheel inputs at the end of the recording; audio was already paused at its natural 21.710181-second single-verse end. Those three scroll events per sample demonstrate scrolling, but cannot establish responsiveness during active playback. Version 2 moves the probes earlier and stores six live media observations. Paused, stopped and stalled-clock cases are rejected; four regression tests cover scheduling and these guards (eleven native cases total). Re-run both profile commands above. Retain the existing reports as rendering evidence; do not replace them or claim scroll acceptance from them. N07 remains open only for the completed performance decision after live-scroll review.

## N07 accepted performance decision — 22 November 2026

Version-2 user reports 2026-11-22T10-33-08-327Z (reflections off) and 2026-11-22T10-36-20-941Z (Finnish reflections) completed all four desktop/phone samples. Normal production hashes and src/public/e2e match. All 12 wheel probes have unpaused, advancing audio, the same source before/after, and a scroll event inside each observation interval. Desktop scrolls the document; phone scrolls chapter-content. Natural pause at the end of the single verse is expected and occurs after the probes.

| Reflection | Viewport | Chapter renders | Verse renders | App commit p95 | Max frame gap |
| --- | --- | --- | --- | --- | --- |
| Off | 1280×800 | 27 | 25 | 16.5ms | 200ms |
| Off | 390×844 | 25 | 25 | 16.1ms | 200ms |
| Finnish | 1280×800 | 22 | 22 | 17.6ms | 300ms |
| Finnish | 390×844 | 27 | 27 | 15.7ms | 250ms |

Only 2:17 rendered in every sample: the other 285 mounted cards remained unchanged. Each sample recorded 33 highlight class changes, 5–6 scroll events and no observer-reported long tasks. Timeline review found maximum Layout durations of 8.3–13.4ms and EventDispatch durations of 26.3–28.8ms; Paint reached 40.7ms in one desktop sample. App Profiler measures rendering, not total input-to-paint latency. Profiling, screenshot tracing and CPU throttling add overhead; 200–300ms frame outliers remain documented and are not proof of uniformly smooth scrolling. The probes demonstrate responsive progress during playback, not a physical-device latency guarantee.

Decision: **N07 Done with no runtime optimization.** There is no demonstrated broad-card render defect or isolated playlist/subscription bottleneck warranting a risk-bearing change. Keep current memoization, timing, media clocks, source selection and scroll behavior. Re-profile if real-device acceptance reports jank. This completes N01–N07; it does not close Safari/device/audio/hosted/editorial gates or integrate Tafsir. Machine-readable evidence: workspace/quran-reader-artifacts/reports/n07-completion-review.json.
