# Comparison, copy and volume focus — 26 November 2026

**Accepted, 26 November 2026:** Todo 37 is Done. Full run passed 820 units at strict 100%, 370 browser cases and 45 Home scenarios with zero findings; source/build and local rollback match. comparison-completion.json and comparison-accepted-release.json preserve evidence. Earlier pending/failure notes below are historical. Only manual/device/owner/host acceptance remains.


The user approved these four concrete findings in workspace/app-review/source-and-ux-review.md. The older workspace/app-review/README.md describes mostly completed N01–N07 work; its 616/617 count is historical. This is a small new follow-up to the accepted 803-unit/340-browser baseline, not a reader redesign or Tafsir integration.

## Behavior

- TranslationPicker keeps two selected editions. Selecting the secondary as primary swaps their order; selecting another edition retains the distinct secondary. Checkbox off and secondary None remain explicit exits. Existing persisted preference ownership stays in ChapterPage; no new storage state is introduced.
- Compared paragraphs display the same readable label as the picker, including Finnish experimental versus Legacy. Labels wrap on a separate line at a relative metadata size; translation text retains the reader's size. fi-legacy still has content lang=fi. Unknown metadata falls back to its supplied code rather than inventing an edition. ChapterVerse retains memoization and its existing props; formatting makes displayed/copied ordering and action callbacks reviewable.
- CopyButton has an initially empty, persistent polite live region with atomic messages. Success is localized EN/FI/AR and visually hidden, preserving the compact toolbar. Failure remains visible. Button name/focus stay stable. Each new copy clears prior feedback; a request generation rejects older completions after a newer operation. Unmounted requests cannot update status or schedule timers.
- VolumeControl is a nonmodal disclosure: focus may move through trigger, slider and mute button. Leaving the root closes without restoring focus. Escape is handled only inside the open control, stops propagation, closes and returns to the trigger. Outside pointer closing remains supported. Escape elsewhere cannot steal focus back from another control.

## Regression and verification

Ten initial new cases failed before implementation (comparison-before.json). The new source tests cover swaps, third choice and explicit exit; visible metadata and copy order; EN/FI/AR announcements and focus; repeated and out-of-order clipboard completions; internal/external/null focus transitions, navigation keys and Escape. Existing lifecycle, media, language, reader and data assertions remain.

Two existing assertions/interactions are intentionally migrated to the approved behavior: the duplicate-selection case expects [en,fi] instead of [en], and the volume Escape event is dispatched from its slider instead of document. Case identities and other checks are preserved. This is not a skipped or weakened regression.

Thirty new browser cases bring discovery to 370 in 27 files: desktop/mobile, three UI languages, comparison persistence/content/copy order, both Finnish editions, both reader-mode copy/volume controls, real Tab/Shift+Tab transitions and stable focus outside the popup. Clipboard failure is injected deliberately; actual assistive-technology speech and device media remain manual acceptance.

```powershell
npm run verify:release
```

Reports are outside the app under workspace/quran-reader-artifacts/reports with comparison-* names. Full local coverage and current-candidate browser results must be recorded before marking this work accepted. [Current release status](../RELEASE-STATUS.md) owns counts; [manual acceptance](FINAL-ACCEPTANCE.md) remains separate. Supplied Tafsir sources and workspace previews are unchanged; app Tafsir stays disabled/on hold.

Local verification completed: **816/816 tests / 96 files, unchanged strict 100% coverage across 83 modules** (1,923 statements, 1,551 branches, 578 functions, 1,476 lines). All prior 803 case identities remain. Lint/types/build and six docs/identity cases pass. Browser discovery is 370, with current local launch blocked by spawn EPERM. comparison-unit-results.json and comparison-local-verification.json preserve exact evidence. Do not mark browser/manual acceptance complete until it has executed on the user machine.

## Profiling-gate follow-up

The first user release attempt stopped in native profiling tests before it could write new unit/browser results. The old profiler depended on ChapterVerse's exact whitespace; formatting exposed that brittle match. Named-function signature matching now tolerates formatting while rejecting missing/ambiguous targets and changed component contracts. Fifteen native tests pass, including all eleven previous cases and four new format/rejection cases. Normal source and dist remain unchanged. Lint/types/tooling and other pre-browser gates pass. Run verify:release again; the prior default reports are not results for this changed candidate. The local 816-test/100% report remains valid for the unchanged app source.

## Browser follow-up: hidden status boxes and native line endings

The next user run passed 816 unit and 352 browser cases; 18 browser failures were isolated to six native clipboard newline comparisons and twelve existing Chapter document-height checks. Hidden persistent live regions used absolute static positions that could escape the reading scrollport and enlarge document overflow. Their clipped boxes now have explicit viewport anchors. Generic sr-only, visible copy-error feedback and reader-frame CSS/geometry expectations remain unchanged. No broad root clipping or skipped checks.

Native Windows clipboard round trips return CRLF. Browser comparison now uses e2e/clipboard-text.ts to canonicalize CRLF pairs only, preserving every other character, all content/order and lone CR. Four new cases verify this; exact writeText argument checks remain in component tests. Original JSON/text and application clipboard writes are not normalized or changed. Frame assertion messages now include numeric bounds/document height. The changed candidate still requires browser execution; Chromium is blocked here by spawn EPERM. Evidence: comparison-browser-352-18-failed.json and copy-status-fix-unit.json.

Correction suite: 820/820 tests across 97 files, strict 100% across the same 83 modules; all previous 816 identities remain. Lint/types/build, native profiler/tooling/docs and packaging pass. To narrow browser feedback before another full release run:

```powershell
npm run test:e2e -- --workers=1 --grep "Comparison retains|Mobile reader frame"
```

This selects 30 existing cases in two files, retaining all content, focus, viewport, scroll and frame assertions. It uses the usual focused-test dev-server configuration. After it passes, run npm run verify:release for the definitive production-build 370-case result and receipt. Current evidence: copy-status-fix-unit.json and copy-status-fix-verification.json. Local browser launch remains blocked; no rendered pass is implied by unit/native results.
