# Reader resource contracts

R04 validates current reader JSON in `src/utils/resourceContracts.ts`, called by `loadJson` before successful data enters the shared cache. Failed validation rejects the request, keeps the invalid object out of the cache and uses existing recovery paths. Technical diagnostics remain development/debug console output; the reader sees localized Retry for required resources. Missing optional word/reflection/introduction content uses the existing fallback or unavailable state.

Validation happens once per fetched resource, not on every audio word tick. Pending-request deduplication, deadlines, stale-response isolation and healthy cache reuse remain intact. Unknown/legacy resource URLs retain their existing dedicated contracts; this is not a universal JSON validator.

| Resource | Contract |
| --- | --- |
| Chapter catalog | All 114 unique canonical IDs, correct verse counts, text labels, revelation type and bounded page ranges. |
| Verses | Complete canonical count, unique positive local IDs and verse numbers, matching chapter:verse key, nonblank Arabic. Embedded English may be omitted for Arabic Page reading; when present it must be nonblank text. IDs are app-local keys, not Quran.com global IDs. |
| Translations | Nonempty array, unique in-range numbers and nonblank string text. Each consumer still checks contextual completeness: the entire selected Chapter translation or every verse on the requested Page. |
| Optional words | Chapter/verse dictionary; nonempty word arrays with unique positive explicit positions, Arabic strings and optional string spelling. Positions are preserved, including non-default positions; they are never derived from array index. Missing maps/entries fall back to the existing Arabic tokenizer. |
| Optional reflections | Partial dictionary with in-range verse numbers and string values. Empty maps, missing entries and blank strings remain unavailable. Non-string values are rejected before trim/render. Actions stay disabled and no empty reflection row is shown. |
| Optional introduction | Matching ID when supplied, and string title/shortText/text/source when supplied. The existing safe HTML renderer remains in use. |
| Verse audio | Schema/reciter/chapter/source-hash shape, complete unique verse keys, exact configured reciter/verse MP3 URL, written-word positions/text, string issue list, finite nonnegative intervals with end after start, numeric ranges and unique in-range mapped positions. Empty mapped-position lists remain allowed for unaligned source intervals. |
| Local audio inventory | Canonical reciter/verse key, exact matching provider URL and `/audio/ayah/{reciter}/{six-digit-verse}.mp3` path. A supplied SHA-256 must have the expected shape. The inventory builder verifies actual local MP3 signatures and receipts; frontend shape validation does not independently hash decoded/downloaded media. An absent entry selects the exact provider MP3; a malformed entry fails rather than silently substituting another recording. |

Chapter mode additionally requires embedded English before using a verse file. If it is absent, the file is evicted and Chapter Retry can fetch a corrected file. Page Arabic remains usable without it; selecting Page English then offers Retry if the field is missing. Complete reordered verse data is rendered canonically without mutating cached source arrays. R03 Page completeness remains a contextual check after shared structural validation.

Audio validation does not infer timing, change timestamps, normalize repetitions or fabricate alignment. Repeated positions across separate intervals and grouped words remain unchanged. Schema validity and an exact URL are not audible timing acceptance; keep source-publisher checks and listening/device release gates.

## Adding or correcting data

Keep the documented schema and canonical identities. Use `npm run test:coverage:100`, `npm run metadata:pages:check`, `npm run check:audio:ayah` and `npm run check:chapter-names:fi`. The resource-contract suite reads every published reader asset and builds the verified local audio inventory, asserting validation does not rewrite data. New data formats need an explicit adapter and tests, not an unchecked type assertion.

For a new reciter, register its verified verse URL folder in `resourceContracts.ts` alongside the existing UI, publisher and downloader registrations; see [reciter onboarding](ADD-RECITER-AYAH-MP3.md). Matching only `verses.quran.com` is insufficient: the reciter folder and requested verse filename must both match.

See [R04 verification](R04-VERIFICATION.md) and [recovery policy](RECOVERY-AND-DIAGNOSTICS.md).
