# N06 — mobile controls assessment

Status: **Done after 736 unit tests, 268 browser tests and the version-2 126-scenario audit passed with matching source/build identity. Physical-device acceptance remains separate.** No copy menu, hidden Tafsir control or extra persistent footer row was introduced. See the dated findings/fixes below; earlier tooling-only notes describe the preparation baseline.

## Preserved product decisions

- Mobile reading-mode selection remains in Settings; desktop retains its existing footer entry.
- Unavailable Tafsir stays visible, grey and natively disabled until real local content is integrated.
- Single-verse Play remains immediately accessible. Copy Arabic/translation names follow UI language.
- Wrapping alone is not a defect and does not justify hiding copy actions. Evaluate reachability, clipping, touch size and owner preference first.

## Run the audit

Wait for any release/test run to finish, then run from D:/Holy-Reader/quran-reader:

```powershell
npm run build
npm run assess:mobile
```

No separate server is needed. The audit owns a temporary production-preview server on an available loopback port, uses isolated Chromium contexts and closes its browser/server. It does not change your existing browser tab's settings. It does not play audio or read/write your clipboard. Use the printed report path when it finishes; artifacts are outside the app under workspace/quran-reader-artifacts/reports/mobile-controls/{timestamp}/.

For an initial Finnish-only run:

```powershell
npm run assess:mobile -- --languages fi
```

An explicit --url can target an already running HTTP(S) server instead; then no server is owned and local source/build identity does not certify the remote deployment. The default local production preview is preferable for reproducible assessment.

## Matrix and output

Default matrix: EN/FI/AR × Forest green/Classic light green × Chapter/Page Arabic/Page translation × seven viewport/text cases = **126 scenarios**. Finnish-only run has 42. Cases cover 320×568, 568×320, 390×844, 844×390, 820×1180 and 1180×820, plus 390×844 with a 200% root-font proxy. Reader text is set to the largest supported level. The root-font proxy is not actual browser text zoom; real browser/device text-zoom acceptance remains manual. Animations and smooth scrolling are disabled only in the audit contexts for stable measurements.

Each scenario records:

- Header/footer/content rectangles, document width, action/header/footer row counts and visible control dimensions.
- Localized Play/copy names, disabled Tafsir, action reachability and no unexpected playback.
- Quiet Page entry, reflection on/off, keyboard Settings activation, mode-link reachability, modal Tab/Shift+Tab wrapping, Escape focus return and touch activation.
- Action and Settings screenshots; failures retain a screenshot when possible. Source/build fingerprints and browser version are in report.json.

README.md links screenshots. report.json is authoritative for collected measurements. Scenario errors are recorded so the rest of the matrix can continue. A completed-with-findings status means observations need review, not a passed acceptance test. A blocked/failed status or zero executed scenarios is not a pass. A new explicit output directory is used for every run; old evidence is not overwritten.

Geometry thresholds are review heuristics: under 24px is flagged as a small-target error and under the project's 44px touch design as a recommendation. This is not an accessibility-conformance certificate; spacing and real touch use still require review. Different-height controls aligned on one centerline count as one row. Disabled controls are recorded without being treated as interactive targets.

## What source inspection establishes

Chapter Settings already has a modal focus owner; Page Settings is native details with Escape/focus restoration. Verse actions deliberately use flex-wrap. Copy buttons have explicit 44px dimensions, while the other verse buttons declare a 44px minimum height without a general minimum width. That is a target-size risk to measure, not a claimed rendered finding. At tablet/landscape breakpoints the actual placement must be inspected rather than assumed from the device name.

Do not redesign toolbar grouping or change the breakpoint/layout model from these source observations alone. Use the generated screenshots/rectangles and owner feedback to select small fixes. Any fix needs a before/after regression and the existing strict unit/build/browser checks.

## Local verification and blocker

Five native geometry cases pass: viewport/rounding, overflow/overlap, target-size categories, disabled controls, desktop scrolling, wrapping and differently sized center-aligned controls. They run through test:mobile-audit and are included in test:all/verify:release. Lint, strict types/build, six documentation/identity tests and tooling probes pass. The compiled application is byte-for-byte identical to the accepted N04/N05 artifact. No full unit or browser rerun is claimed for this tools-only addition; the existing 731 unit cases and 256 browser cases are unchanged.

Actual browser launch here remains blocked by spawn EPERM. A separate hidden direct-browser probe also exited before a CDP connection was available. The audit correctly emitted status=blocked, browserExecuted=false and zero executed scenarios. No UI measurements/screenshots were fabricated; native helper passes do not close N06. Developer diagnostics and blocked-attempt reports are outside the app, never reader UI.

## Acceptance after collection

- Inspect representative screenshots across languages, palettes, narrow/rotated layouts and enlarged text. Review any interaction errors before trusting row/target summaries.
- Decide whether Settings is discoverable, whether wrapped copy controls remain convenient and whether any measured targets/clipping merit a fix. A no-change decision needs actual evidence too.
- Check the intended phone/tablet with real touch and browser text zoom; confirm mode switching, Play reachability, copy names and Settings keyboard/focus where supported. Existing Safari/screen-reader/Firefox gates remain separate.
- Record observed findings/decision and before/after tests for any change. N07 profiling and Todo 33 Tafsir stay queued; do not mark N06 Done from source inspection or a blocked audit.
## First completed assessment and confirmed fixes

The owner's report at workspace/quran-reader-artifacts/reports/mobile-controls/2026-11-22T08-56-23-252Z/report.json completed all 126 scenarios with Chromium 158.0.8127.18. The original report and screenshots remain unchanged. It recorded 1,450 repeated observations: 1,444 under-44 recommendations and six desktop Settings focus-return failures. These are not 1,450 unique product defects.

Representative screenshots inspected: Finnish narrow Chapter actions; English desktop View panel; Finnish enlarged Chapter footer; Finnish narrow Page translation tools; Arabic Classic enlarged Page Settings. Source/rendered evidence confirms:

- Escape from a desktop panel drops focus instead of returning to the opener (six measured language/palette instances). Four new regressions failed before the fix; the handler now restores the corresponding opener without stealing focus when Escape is pressed elsewhere.
- Verse Play was about 34px wide; Page button rules also reduced some verse tools to 38px high. Core action/navigation buttons now have explicit 44px minimums. Copy and disabled Tafsir remain exposed; no secondary menu was introduced.
- At the 200% root-font proxy the Chapter footer Play grew beyond its fixed bar. Icon sizes are now bounded and neighboring touch slots spaced, preserving centered Play. On phone widths Scroll to top occupies the left end and Volume the right end, so larger targets do not collide. Desktop keeps the existing organization with adjusted spacing.
- Page translation display controls overlapped Play in the enlarged-font screenshot. Their existing grid column now permits reflow within its allocated width. Page tools anchor above the footer's actual height rather than a hardcoded 76px offset. Tools remain contextual/overlaid, with no extra persistent footer row. Native header fields can grow vertically with enlarged text instead of clipping their value.

## Measurement corrections

The first audit incorrectly counted controls inside closed native details panels: those descendants can retain rectangles without being painted. Version 2 records actual CSS/closed-details visibility and excludes them. Scrolled/ancestor-clipped controls carry a painted hit rectangle so hidden overflow does not generate overlap false positives. It also detects enabled-control intersections and toolbar controls clipped beyond their viewport/container, rather than checking bar containers alone. A fixture reproduces the actual Page Translation/Play overlap. Nine native geometry cases now pass, including these corrections. Retain the original report as baseline evidence, but do not directly compare its warning total with version 2 as if the measurement method were identical.

## Local verification and follow-up

736/736 tests across 89 files pass at unchanged strict 100% coverage across 78 runtime modules (statements 1835/1835, branches 1485/1485, functions 551/551, lines 1438/1438). All 731 prior case identities remain; five focus regressions were added. Nine native geometry and six docs/identity cases, lint, types and build pass. Twelve new browser cases cover the four desktop panels, core touch targets, centered/separated transport, enlarged labels and contextual tools above an unchanged footer row. Full discovery is now 268 browser cases. No audio timing/provider/preload logic, public content or availability policy changed.

Browser execution here remains blocked. N06 is **not Done** until the changed candidate passes browser verification and the corrected audit/screenshots are reviewed. Small residual under-44 recommendations may remain for compact controls; a recommendation alone does not justify redesign. Actual physical-device/text-zoom acceptance is still distinct from the root-font proxy.

Run sequentially from the app after any previous test run has finished:

```powershell
npm run verify:release
npm run assess:mobile
```

The first command builds the candidate; the second starts its own preview and writes a new version-2 report. N07 remains queued.

## Accepted version-2 result

736 unit and 268 browser cases passed with zero skips/flakes; release source/build hashes match the 126-scenario audit at workspace/quran-reader-artifacts/reports/mobile-controls/2026-11-22T09-45-42-507Z/report.json. Zero errors; 66 repeated under-44 recommendations are compact Language/Chapters/Dark mode controls, not overlap or clipping failures. Enlarged-font Chapter/Page screenshots were reviewed. Core verse actions and transport are enlarged and contained; no further redesign is justified by these observations. N06 is Done for this assessment. Actual Safari/device/zoom acceptance remains external. Accepted receipt/results are archived with the n06 prefix. N07 profiling is next.
