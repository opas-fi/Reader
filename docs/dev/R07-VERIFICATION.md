> Current checkpoint (22 November 2026): implementation and automated language/name/focus regressions are accepted in the 778-unit / 298-browser baseline. Only real assistive-technology acceptance remains. Earlier execution counts below are historical. See [final acceptance](FINAL-ACCEPTANCE.md).

# R07 — content languages and transport names

20 November 2026. Verification pending browser and real assistive-technology acceptance.

Chapter translation paragraphs now identify their content language independently of the UI. Finnish Legacy maps to fi; English is en; Arabic stays ar. Global Chapter reflections identify their reflection language. Page translation text also normalizes fi-legacy to fi, and embedded verse-action buttons explicitly retain the UI language when nested within Arabic or translated reading text.

MiniPlayer Previous/Next Surah labels are localized in English, Finnish and Arabic. Restart and scroll-to-top buttons have explicit accessible names as well as tooltips; unavailable navigation symbols are hidden from assistive technology. Scroll-to-top wording now describes the action on the reading pane. Existing copy names, disabled Tafsir/reflection states, skip navigation and modal focus behavior remain covered by the unchanged existing suites.

Six new component regressions failed before implementation and passed after it. They cover all three UI languages with mixed Finnish Legacy/English content, Arabic, global Finnish reflection, copy and transport names, and Page Arabic/Finnish Legacy/English/Finnish changes. Evidence: workspace/quran-reader-artifacts/reports/r07-before.json and r07-focused.json.

Twelve browser cases (six cases in each existing project) add DOM language checks plus keyboard activation of up/volume and Escape focus restoration. Discovery passes; no browser execution is claimed here. Production build passes. No timing, audio source or content data changed.

Run:

```powershell
npm run test:e2e -- --workers=1 --grep "content language|translation language"
npm run verify:release
```

Manual acceptance still required: with a real screen reader, check Finnish/English pronunciation when UI is Arabic and localized transport announcements; keyboard-tab the controls and confirm settings/volume close restores focus. Automated lang/name assertions do not certify actual speech or pronunciation.

Full suite: **576 tests across 66 files passed**, strict **100% coverage** across 64 runtime modules: 1643 statements, 1304 branches, 489 functions, 1325 lines. Unit report: `workspace/quran-reader-artifacts/reports/r07-unit.json`; source fingerprints: `r07-verification.json` alongside it.
