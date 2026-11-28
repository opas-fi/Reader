# Front-page Surah names

The front-page translated names, Continue reading title and translated-name search follow the **primary translation edition**, independently of the UI-label language. Finnish (`fi`) and Finnish Legacy (`fi-legacy`) use Finnish names; English uses the catalog's English names. When two translations are selected, the first controls these names. Arabic script and the catalog's Arabic transliteration remain available.

Finnish names are imported from `planning/prompts/Holy-V1-FI-johdanto.json`, using the explicit `sura` ID and title pattern:

```text
Koraani - Lehmän suura (AL-BAKARAA)
          └ Finnish name ┘
```

The importer strips the fixed prefix and final parenthesized name, trims the extracted name and preserves source spelling/capitalization. It validates all 114 unique Surah IDs and title formats before writing. It does not guess corrections for joined words or apparent typos in the supplied source.

```powershell
Set-Location D:\Holy-Reader\quran-reader
npm run import:chapter-names:fi
npm run check:chapter-names:fi
```

For a relocated source, pass `--source PATH` to either command. They update/check `src/data/metadata/chapter-names-fi.json`, which includes source filename and SHA-256 provenance. Only the small name dictionary is bundled; the introduction paragraphs remain outside the app. A normal build needs the generated file, not access to planning/. Avoid importing a public/ JSON path into JavaScript.

`HomePage.tsx` derives localized copies of catalog records using `chapterTranslationName.ts`; it does not mutate the cached catalog. Search then matches those names, Arabic script, transliteration or Surah number. Returning from the reader picks up the saved primary translation. The reader's Surah selectors retain their existing canonical-name presentation; this change is scoped to the front page.

Tests cover Finnish/Legacy/English primary choices, independence from UI labels, Finnish search, Continue reading, preserved transliteration and safe catalog fallback. Browser regression coverage changes translation in the reader and returns Home on desktop/mobile. Use [TEST-COMMANDS.md](TEST-COMMANDS.md); the focused browser filter is `--grep "front-page names"`.
