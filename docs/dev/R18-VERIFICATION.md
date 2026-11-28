> Current checkpoint (22 November 2026): automated frame/rotation regressions are accepted in the 778-unit / 298-browser baseline. Manual Firefox presets and physical-device/browser-chrome confirmation remain open. Earlier pending-run notes below are historical. See [final acceptance](FINAL-ACCEPTANCE.md).

# R18 — persistent mobile reader controls

20 November 2026. User confirmed the issue in both reading modes. Priority P1. **Verification pending:** implementation, unit/coverage and build pass; actual browser acceptance remains pending (`spawn EPERM`). Native computer-use inspection also failed because its connection pipe was unavailable, so the user's exact device rendering was not visually reproduced here.

## Behavior and change

On phones and tablets (up to 1024px), the reader owns the dynamic viewport. The Chapter header and playback footer sit outside a bounded, independently scrolling `.chapter-content` pane. Expanding a long introduction, showing reflections or enlarging text can increase that pane's scroll height without pushing the controls down the document. The layout includes a viewport-height fallback, zero minimum flex heights and safe-area bottom padding.

Chapter audio-follow scrolling and the up button now use the mobile pane; desktop retains document scrolling. Visible-verse tracking listens to the pane as well as the window. Verse seeking still uses native scrollIntoView, with a mobile scroll margin appropriate to a header outside the pane. Both Chapter content and Page paper can receive keyboard focus for scrolling.

Page mode retains its header/paper/footer grid. The extra site footer previously rendered underneath Page mode is removed; the Home footer remains. On mobile, the outer app is viewport bounded, preventing document scroll from moving the reader frame. Desktop Chapter layout is unchanged.

This makes the intended header/content/footer contract explicit. The source showed document scrolling in Chapter mode and an additional site footer in Page mode; the exact device-specific cause of the reported Chapter positioning could not be confirmed without the live browser.

## Tests

The new Page-footer regression failed with the old App footer condition and passed after restoring the fix (`workspace/quran-reader-artifacts/reports/r18-before-footer.json`). Three focused component/helper tests cover one Page footer, header/player outside the Chapter scroller, mobile word-follow/up scrolling, retained control nodes, keyboard-focusable content and desktop/no-layout fallback behavior. Previous audio, timing, settings, copy, reflection and introduction tests remain intact.

Full suite: **564 tests / 65 files**, strict **100% coverage across 64 runtime modules**: 1641 statements, 1298 branches, 489 functions and 1324 lines. Production build passes. Public content/audio and timing metadata are unchanged; playback clocks/source selection are unchanged.

Eight new browser cases in `e2e/mobile-reader-frame.spec.ts` cover both modes in English/Arabic, in desktop and mobile browser contexts resized to mobile viewports. They use 320×568, 390×844 and 640×360 layouts; expanded/enlarged Chapter information and long Page reflections; top/middle/end scrolling; keyboard PageDown; fixed viewport bounds for both bars; and zero outer-document scrolling. These are computed geometry/intersection assertions. They are discoverable but not claimed as passing here.

## Run

From the app directory, reload the updated app and check both mobile modes. Then run:

```powershell
npm run verify:release
```

The current suite has **134 browser cases**. For a focused frame check:

```powershell
npm run test:e2e -- --workers=1 --grep "Mobile reader frame"
```

The new viewport behavior needs actual Safari/device/browser-chrome acceptance too. Mocked media/component geometry does not certify those environments. Source/build fingerprints: `workspace/quran-reader-artifacts/reports/r18-2026-11-20/verification.json`; unit output: `workspace/quran-reader-artifacts/reports/r18-final-unit.json`.

## Tablet breakpoint follow-up

Firefox preset evidence showed an 820×1180 layout viewport (visual viewport identical, scale 1), outside the original 768px frame breakpoint. Its Chapter content therefore used document scrolling. The captured footer itself was fixed at y=1121–1180; this evidence does not prove it was hidden. Manual 320×430 rendering correctly bounded both controls and the pane.

The bounded reader frame and Chapter scroll helpers now cover widths through 1024px. Compact control styling retains its separate 768px breakpoint. Browser geometry cases now also cover 820×1180 and 1024×768, including both modes and language directions. Component audio-follow/top-button coverage runs at 375, 820 and 1024px. Desktop document scrolling above 1024px remains covered.

The previous candidate passed the user’s full 134-case browser suite, but did not resolve manual preset acceptance. That result does not certify this tablet follow-up; rerun the focused browser cases and check Firefox device presets. Production build passes. Timing metadata and playback clocks are unchanged.

Tablet follow-up verification: 566 tests across 65 files passed, strict 100% statements/branches/functions/lines across 64 runtime modules; production build passed. Unit evidence: `workspace/quran-reader-artifacts/reports/r18-tablet-unit.json`. Browser/manual Firefox preset verification remains pending.

### Preset screenshots and selector follow-up

The user’s focused browser report passed 8/8 cases (start 2026-11-20T14:20:21Z), with no skips/failures/flakes. Subsequent screenshots show the 414px preview approximately 621 screen pixels wide, consistent with 150% display enlargement; the visible developer-tools area crops the device viewport. Fit-to-window/display-scale confirmation is requested before treating the footer as outside the layout viewport. This remains a hypothesis pending user confirmation, not device acceptance.

The 820px tablet header visibly squeezed the Surah name. The compact Chapter control rail now applies through 1024px, matching the reader frame. Regression cases require a visible settings control, hidden desktop value groups and at least 120px for the Surah selector at every tested phone/tablet size. Production build passes; these amended browser assertions need a fresh run. The prior 566-test/100%-coverage result predates this CSS-only follow-up.

### Rotation evidence and narrow-header regression

Latest focused run: four Chapter cases failed because the selector measured 110px at 320px width, below the newly required 120px; all four Page cases passed. Preserved report: `workspace/quran-reader-artifacts/reports/r18-selector-4-failed.json`. Reduced compact header/left-rail gaps and verse selector width from 48px to 44px, preserving touch targets and the existing 120px assertion. Added horizontal-overflow checks and a 414×846 → 846×414 → 414×846 rotation sequence. Build passes; amended browser tests await execution.

The landscape screenshot shows the 846×414 preview about 1269×621 screen pixels, with the footer at its bottom. The white space below is outside the simulated viewport. The portrait preview at the same scale extends below the captured developer-tools area. This evidence supports preview cropping rather than misplaced app controls in these two screenshots. Manual acceptance at a fitting preview scale remains requested.

V0.41 comparison: restored Chapter viewport-fixed player with reserved content space; see [comparison](R18-V041-COMPARISON.md). Build passes; amended browser/manual acceptance remains pending.
