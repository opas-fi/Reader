# Reader-first entry

Updated 27 November 2026.

The app root (no hash or #/) redirects to #/chapter/1 using history replacement, without autoplay. Saved preferences remain; startup deliberately opens Surah 1 rather than automatically resuming. Existing chapter/page deep links keep their destination.

The landing page is now #/home. A localized Home icon in both reader headers opens it; leaving the reader stops and disposes playback. The landing page retains search, start/resume actions, appearance controls and its index. Error recovery and unknown-route links also lead there.

Regression coverage includes root entry with a saved Page position, all three UI languages, Home navigation during playback, keyboard navigation, browser Back and phone/tablet/landscape frame geometry. Existing landing-page tests and audits now visit /home.

Run from quran-reader:

~~~powershell
npm run test:coverage:100 -- --maxWorkers=1
npm run test:e2e -- --workers=1
npm run check:docs
npm run test:types
npm run build
~~~

Browser and manual device acceptance must be recorded against this changed candidate; the preceding accepted release receipt does not cover these source changes.

## Validation — 27 November 2026

832/832 unit/component tests across 98 files passed; strict 100% statements, branches, functions and lines across 84 runtime modules. Types, production build and documentation checks passed. Browser discovery: 388 cases across 28 files; execution blocked here by spawn EPERM. Lint is blocked here by Windows Application Control loading the oxlint native binding. Run the browser suite and lint in the permitted local terminal; responsive visual acceptance remains pending.

Browser follow-up: 28 stale Home-navigation cases were corrected to click the header Home link after the user run. Full browser rerun remains pending; see Todo 38.
