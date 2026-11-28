> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Use the word index for contextual language learning

Recommendation: start with a separate **context-first beta prototype**, using Surahs 1 and 112–114. Keep it outside the reader until the learning content and sound examples have been reviewed. The current reader has no learning mode yet.

## What exists versus what must be added

Existing data can already provide Arabic verse text, each written-word occurrence, Finnish/English verse translations, two reciters and source-bound audio intervals. The exported SQLite/JSON index provides fast lookup of repeated exact written forms and their verse contexts.

The existing translations are **whole-verse translations**, not reviewed word-to-word alignments. They are useful context, but Arabic, Finnish and English order/morphology differ. A word can correspond to a phrase, and its meaning may vary by context. Do not split or align translations by word index, or present a verse translation as an individual-word gloss. Finnish Holy-V5 is experimental and should be reviewed before making teaching claims.

The concrete [verse 1:1 example](../examples/word-learning-1-1.json) shows this distinction: sentence translations have `scope: whole-verse`; per-word reviewed meanings remain null; audio references retain their actual interval positions/groups. Regenerate with `npm run example:learning`.

## A useful first learning session

1. Choose learning direction independently of the UI language: Arabic → Finnish, Arabic → English, or Finnish ↔ English using the same verse context.
2. Read and listen to the whole verse with both contextual translations available on demand.
3. Select an Arabic occurrence. Highlight that position and play its real interval; if the source interval covers a group, highlight/play the whole group and say so. Missing timing means no guessed word-audio action.
4. Show the whole verse translation as context. Show an individual-word/phrase meaning only when a reviewed occurrence-level gloss exists; otherwise offer context listening/reading rather than a vocabulary quiz claiming a meaning.
5. Offer other occurrences of the same written form, each with its own verse, translations and sound. Later a reviewed lemma/root layer can connect inflected forms; the present search keys alone are not morphological analysis.
6. Record learner progress by item, direction and skill. Distinguish listening, recognition and recall instead of treating one successful answer as mastery of every sense.

For Finnish/English learning, parallel verse translations can support reading comparison, listening-to-context and sentence-level comprehension. They are independently translated from Arabic; do not treat their token positions as direct equivalences. Finnish/English vocabulary exercises still need reviewed phrase/sense alignment.

## SQLite for authoring; JSON for small lessons

Use the generated `workspace/quran-word-index/words.sqlite` as a read-only corpus. It already contains words, occurrences, source intervals and their many-to-many links. Its integrity was checked. Do not edit regenerated corpus tables as the only home for annotations.

Keep editorial and learner data in a separate `learning.sqlite` (or separate versioned JSON files):

| Dataset | Key and content |
|---|---|
| Verse context | verse key + language + edition; full translation text, attribution and source hash |
| Occurrence gloss | occurrence ID + target language + sense; word/phrase meaning, reviewer, source and approval state |
| Phrase alignment | verse key + Arabic position group + target-language span; reviewed many-to-many mapping |
| Morphology | occurrence/form ID; supplied lemma/root/inflection plus provenance |
| Progress | local learner ID + item ID + direction + skill; attempts, review stage and due date |

Those are proposed additional datasets, not tables already populated by the exporter. Validate every annotation's occurrence ID against the generated corpus. Keep edition and source identity explicit so an updated translation does not silently inherit an old alignment.

Example query using the **existing** SQLite tables: find other occurrences of the exact written form at 1:1:2, with their available sound intervals:

```sql
SELECT o.id, o.verse_key, o.position, w.arabic,
       s.reciter, s.audio_url, s.from_ms, s.to_ms, s.positions
FROM occurrences o
JOIN words w ON w.id = o.word_id
LEFT JOIN occurrence_segments x ON x.occurrence_id = o.id
LEFT JOIN segments s ON s.id = x.segment_id
WHERE o.word_id = (SELECT word_id FROM occurrences WHERE id = '1:1:2')
ORDER BY o.id, s.reciter, s.from_ms;
```

Null sound fields remain unavailable. Repeated rows can represent different reciters or multiple intervals; do not collapse them into fabricated individual-word boundaries.

An export step can join corpus results to editorial/context data and create small, versioned lesson JSON files, shaped like the supplied example. The browser can load those lesson files without downloading the entire SQLite corpus. SQLite is preferable for corpus search, content review and progress queries; JSON is convenient for portable lesson packs and a static/offline prototype.

## Suggested first milestone

Prepare a small set of reviewed Finnish/English word/phrase glosses from the pilot Surahs. Validate each sound cut audibly, including grouped intervals. Build a simple select-word → listen → reveal-context flow, then test it with Finnish/English speakers before adding quizzes or scheduling. Do not promise comprehensive word meanings, isolated pronunciation or learning effectiveness from the timing index alone.

See [index schema/export](WORD-INDEX.md), [the user-facing proposal](../user/LEARNING-PROPOSAL.md), [examples](../examples/README.md), and [the beta release status](../RELEASE-STATUS.md).
