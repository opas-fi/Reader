> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Export a Quran word index for a future teaching project

The optional offline exporter is `../workspace/quran-reader-tools/scripts/export-word-index.js`, relative to the app. It reads the existing published word/timing documents; it does not download audio, modify playback or add a teaching UI.

```powershell
Set-Location D:\Holy-Reader\quran-reader
node ..\workspace\quran-reader-tools\scripts\export-word-index.js --out ..\workspace\quran-word-index --sqlite
```

The complete export has already been generated at `D:\Holy-Reader\workspace\quran-word-index`. The exporter refuses an existing output directory to protect later annotations. To regenerate, choose a new output name. A small pilot:

```powershell
node ..\workspace\quran-reader-tools\scripts\export-word-index.js --from 1 --to 5 --reciters 7,3 --out ..\workspace\quran-word-index-pilot --sqlite
node --test --test-isolation=none ..\workspace\quran-reader-tools\scripts\lib\check-word-index.mjs
```

Without `--sqlite`, only JSON/JSON Lines files are written. SQLite uses Node 24's built-in [DatabaseSync](https://nodejs.org/docs/latest-v24.x/api/sqlite.html); this preparation tool may emit an experimental-feature warning on the installed Node version. No new package is required, and SQLite is not part of the browser application.

## Files and identity

- `index.json`: scope, counts, reciters and SHA-256/source provenance for every input chapter.
- `words.jsonl`: one exact NFC-normalized written form, a stable text-hash ID, a diacritic/tatweel-stripped search key, and empty Finnish/English meaning fields.
- `occurrences.jsonl`: every verse/word position, linked to its exact written-form ID. The same written form may have many occurrences and context-dependent senses.
- `audio-segments.jsonl`: original reciter/verse MP3 URL, relative start/end milliseconds, positions, grouping/mapping flags and source identity.
- `occurrence-segments.jsonl`: many-to-many links between word occurrences and source intervals.
- `words.sqlite`: equivalent indexed tables, plus an initially empty `meanings` table with language, sense, source and review status. Integrity and foreign-key checks run after export.

The generated complete index contains **77,429 word occurrences**, **21,287 exact written forms**, and **154,759 intervals** for reciters 7/3. There are **34 grouped intervals**, **19 unmapped intervals**, and **5 occurrences without an interval link in either reciter**. Counts describe this source version, not a claim that each written form is a unique dictionary word/root.

Search keys are lookup aids. They are not lemmas, roots or a reason to merge Arabic letters with different meanings. Original written forms and verse positions are retained. Prefixes/suffixes, morphology and meaning-by-context require a later lexical layer.

## Sound: preserve the actual timing semantics

Many occurrences have a single-word interval, but not all. A source segment can cover several written positions; one written word can also have multiple intervals. Some mappings are unavailable. The exporter preserves those facts and never divides a group evenly or invents a missing timestamp.

For playback, resolve an occurrence through `occurrence_segments` to `segments`. Seek its exact verse MP3 to `from_ms / 1000` and stop at `to_ms / 1000`. A grouped segment speaks the group; label it as such in teaching exercises. Verify word-only cuts audibly because coarticulation, connected recitation and MP3 seek precision may make a clipped word unsuitable in isolation. A verse-context playback option remains useful.

Example SQLite query (bind `:occurrence` to a key such as `1:1:1`):

```sql
SELECT w.arabic, s.reciter, s.audio_url, s.from_ms, s.to_ms, s.positions
FROM occurrences o
JOIN words w ON w.id = o.word_id
JOIN occurrence_segments x ON x.occurrence_id = o.id
JOIN segments s ON s.id = x.segment_id
WHERE o.id = :occurrence
ORDER BY s.reciter, s.from_ms;
```

Unmapped intervals are retained in `segments` for review but are not attached to guessed word positions. Missing links mean unavailable, not silent audio or zero-duration pronunciation.

## Meaning: a separate reviewed source

Current timing documents do not supply trusted Finnish/English lexical meanings. The exporter leaves them empty. Do not derive individual-word meanings by splitting a verse translation: Arabic and Finnish/English word order and morphology do not align that way.

Later, import an attributed/licensed word-level lexicon or reviewed teaching dataset. Record lemma/root where supplied, inflection, sense, source and human review status; allow occurrence-specific senses as well as written-form defaults. Keep original imports outside the app and preserve their provenance. For Finnish, use reviewed Finnish meanings rather than automatically relabeling English glosses. Keep annotations separate from generated timing exports so regeneration cannot overwrite editorial work.

The next useful prototype is a small reviewed set (for example Surahs 1 and 112–114), with real Finnish/English glosses, group-aware sound playback and verse-context links. The complete index is a foundation, not yet a validated Arabic teaching curriculum.

## Next: contextual learning

Use [CONTEXT-LEARNING.md](CONTEXT-LEARNING.md) for the proposed SQLite authoring layer, JSON lesson packs and learning flow in both directions. A real-data [verse 1:1 example](../examples/word-learning-1-1.json) pairs contextual translations with existing word audio and deliberately empty word glosses. Regenerate it with `npm run example:learning`.
