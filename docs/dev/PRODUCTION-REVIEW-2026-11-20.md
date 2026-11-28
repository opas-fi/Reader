# Production source and design review 20 November 2026

## Release recommendation

**Do not treat a successful Safari test as the only remaining production gate.** The current reader has a sound foundation and strong automated regression coverage, but this review reproduced two high-priority recovery defects: indefinitely pending metadata can leave playback busy without recovery, and a failed chapter catalog can remove Chapter mode's header/player without offering Retry. Fix those before a public release. Complete the current full browser suite against the final production build and verify the actual HTTPS/data/media deployment as well as the separately planned Safari acceptance.

This is a review of v0.4.0 as it exists, not an implementation change. No application source, playback behavior, public data or backup was modified during this review. Diagnostic probes were placed outside the app's normal test suite. Their passing assertions reproduce defects; they are not additional release-acceptance passes.

The shipped player remains the individual-verse MP3 player. The chapter-audio/repeated-word player exists only in the two standalone HTML tools. A release can retain the verse player with its explicitly accepted source limitations; it must not be described as including the chapter experiment's repeated-word behavior. Integrating that experiment would create a new candidate requiring its own tests and listening acceptance.

## Scope and evidence

Reviewed the React routes and reader components, audio controller/resolver/preloader, resource/cache/retry behavior, preferences and localization, CSS/theming structure, accessibility affordances, build/media manifests, release scripts, documentation and tests. The assessment combines source inspection, a fresh application check and isolated fault reproductions.

| Check | Result on 20 November 2026 |
|---|---|
| Application suite | 353 tests passed across 55 files |
| Coverage | 100% statements, branches, functions and lines across 60 included modules |
| Coverage counts | 1,467 statements; 1,125 branches; 428 functions; 1,209 lines |
| Production build and TypeScript build checks | Passed |
| Canonical page/juz source comparison | Passed |
| Published verse MP3/timing archive comparison | 228 files / 12,472 pairs verified |
| Finnish chapter-name source comparison | All 114 verified |
| Legacy timing-correction registry | 0 corrections; structural check passed |
| npm audit, runtime-only and all dependencies | 0 reported advisories at review time |
| New diagnostic probes | 8 assertions reproduced the findings below |
| Current browser suite | 92 cases; launch blocked here by spawn EPERM, not a passing run |
| Real Safari/device playback | Separate user acceptance, as requested |
| Actual deployed HTTPS/data/media acceptance | Still required; no deployment URL supplied |

Evidence directory: D:/Holy-Reader/workspace/quran-reader-artifacts/reports/production-review-2026-11-20. It contains unit-results.json, probes-results.json, both npm audit outputs, browser-attempt.log and the resolved compiler configuration. Older saved browser results do not establish a pass for the current palette/build.

The reviewed-source-manifest.json fingerprints 1,758 source/config/test/public files, excluding documentation, dependencies, build outputs and external probes. Combined source digest: **6f344e5fa6ddf60473781373569c94548dd8262b3c5a74f1570ddb370c16edb0**. This identifies the reviewed inputs; the release candidate after fixes needs a new fingerprint.

## What is strong in the design

1. **Small, understandable deployment architecture.** This is a static React/TypeScript reader without a required application server or account backend. HashRouter makes chapter/page links usable on a root-hosted static deployment without route rewriting. The production bundle is about 412 kB of JavaScript before compression, approximately 128 kB gzip. This is a reasonable starting point; a framework rewrite is not justified for launch.
2. **Source-aware playback.** Both readers share AyahPlayback and use a matching verse file with a relative clock. Verse identity comes from the chosen file, rather than searching overlapping chapter timestamps. Native media end advances the playlist. Generation checks and seek cancellation prevent many stale navigation completions. Grouped word intervals are represented without inventing individual timings.
3. **Careful local audio provenance.** Local MP3s are selected through a build-generated manifest and source receipts/hash checks. Missing entries use the paired provider URL. Local-source tests cover all verses of 112–114 for both reciters. The external audio-library packaging path avoids forcing a complete media library into the app build.
4. **Useful shared UI foundations.** ReaderShell/Header/Footer, preference controls, verse actions, copy controls and palette tokens form a recognizable component-based layout system. Desktop uses grids and mobile uses compact controls and settings panels. UI direction is separated from Arabic text direction, preserving the requested physical layout. The new palette preference synchronizes multiple controls and tabs.
5. **Recovery and content safeguards already exist.** Requests are deduplicated, completed resources cached and stale hook completions ignored. Chapter translations bind by explicit verse number, validate imported entries and offer retry. Surah information rebuilds an allowlisted set of React elements instead of inserting arbitrary source HTML. Technical diagnostics are restricted to development/debug mode.
6. **Substantial regression evidence.** The test suite covers selected-verse playback, Basmala, timing groups, local preference, copy labels, translation identity, page boundaries and important navigation/failure cases. Strict coverage thresholds are enforced, and the release script checks the production build. Preserving raw sources and separating the experimental chapter player from the live reader are good decisions.

This is a custom component and design-token system, not a formal Material/Bootstrap design system. It is coherent enough to evolve. Its main weakness is uneven enforcement across large page components, CSS layers and duplicated state ownership.

## Findings

Priority meanings: **P1** should be fixed before public launch; **P2** is a concrete reliability, accessibility or maintenance issue that should be scheduled and explicitly accepted if deferred; **P3** is a lower-priority improvement. Release-evidence requirements follow in a separate section.

### F01 P1 Metadata can remain pending indefinitely

**Evidence:** [useJsonResource.ts](/D:/Holy-Reader/quran-reader/src/hooks/useJsonResource.ts:13) calls fetch without a deadline. Its pending map retains unresolved promises, while forgetJson only clears completed cache entries. [AyahPlayback.start](/D:/Holy-Reader/quran-reader/src/utils/ayahPlayback.ts:116) sets busy before awaiting the metadata loader; the 30-second media timer is installed later, after a source is assigned.

**Reproduction:** the review probe injects an unresolved metadata request and advances fake time by two minutes. Playback remains busy with error=false. A second probe shows that forgetting/retrying a hung resource returns the same unresolved promise and issues no new fetch. In Chapter mode, an initial hung resource can also keep readiness disabled before the player is started.

**Impact:** a stalled network/resource can leave a reader in permanent loading/busy state without a usable Retry action. Normal online Safari playback does not exercise this failure.

**Change:** give resource requests a bounded timeout and abort path, clear their pending entries on settlement, and make cancellation/retry generation-aware. Start an overall playback preparation deadline before metadata is awaited. Show a calm localized recovery action, with technical detail only in development/debug diagnostics.

**Acceptance:** unresolved fetch becomes recoverable within the defined deadline; retry creates a fresh request; stale timeout/abort responses cannot alter a later selection; shared consumers still deduplicate correctly; real foreground playback and preloads remain independent.

### F02 P1 Chapter catalog failure removes essential controls without Retry

**Evidence:** [ChapterPage.tsx](/D:/Holy-Reader/quran-reader/src/pages/ChapterPage.tsx:62) discards useChapters loading/error state. Its header, audio component and footer depend on a matching chapter at lines 278 and 762. The visible error branches handle verses, audio metadata and manifest failures, not the catalog failure.

**Reproduction:** return HTTP 503 for chapters.json while other files succeed. Seven verse cards render for chapter 1, but the reader header, audio element and bottom player are absent and no Retry button is offered.

**Impact:** direct navigation to a chapter can leave the user without normal app navigation/playback and without an in-app recovery action after a temporary request failure.

**Change:** consume catalog loading/error explicitly, retain an accessible way back, and expose a localized retry that reloads the catalog. Avoid presenting missing essential controls as a successfully loaded reader.

**Acceptance:** an initial catalog 503 followed by a valid response recovers on the same route without reloading the tab. Test direct chapter links and navigation from Home on desktop/mobile.

### F03 P2 Page Retry cannot recover cached incomplete content

**Evidence:** [PageReader.tsx](/D:/Holy-Reader/quran-reader/src/pages/PageReader.tsx:89) loads translation content through loadJson and rejects a page when a requested translation entry is missing. Its Retry at line 295 increments a counter without invalidating the successfully cached but unusable resource.

**Reproduction:** first return HTTP 200 with only one Finnish translation entry, then make the server return the correct file. Clicking Retry still produces the same error: the translation request count stays at one, because the incomplete response is cached.

**Impact:** after a bad import or mixed deployment, correcting the server does not let the current tab recover through its advertised Retry action. HTTP failures already recover better because rejected responses are not cached.

**Change:** validate the data before treating it as a successful cached resource, or invalidate the specific failed page dependencies on retry. Reuse the translation identity rules in Chapter mode rather than maintaining weaker Page-mode rules.

**Acceptance:** a semantically invalid HTTP-200 translation or verse document can be replaced and recovered by Retry. Reordered entries remain correctly matched; duplicate/missing verse identities are rejected; no language substitution occurs.

### F04 P2 Runtime resource contracts are uneven

**Evidence:** [useChapters.ts](/D:/Holy-Reader/quran-reader/src/hooks/useChapters.ts:4) and useVerses trust the generic type given to useJsonResource. The catalog probe supplies a JSON object: loading completes with no resource error, but the array consumer cannot call map. [ayahAudio.ts](/D:/Holy-Reader/quran-reader/src/utils/ayahAudio.ts:11) validates the envelope, not every verse/word/segment. Its URL check accepts any MP3 under the allowed provider host.

**Reproduction:** a metadata entry labelled 37:130 with the allowed provider URL for 1:1 passes the audio resolver. This is a validator gap demonstrated with injected data, **not a claim that the current published catalog is mismatched**. The current 12,472 pairs passed archive verification.

**Change:** add small resource-specific guards at loading/import boundaries: array shapes, verse identity/coverage, segment/value types and expected audio identity. Validate reflection values too; an object with non-string values currently passes its map check and can later fail at trim. Reject/evict invalid resources before rendering them. Do not guess timings to make a schema pass.

**Acceptance:** malformed valid JSON yields recoverable localized UI rather than a render exception, misleading content or an incorrect MP3. Add an atomic data/version validation step to release packaging.

### F05 P2 Preference storage can prevent startup

**Evidence:** [i18n initialization](/D:/Holy-Reader/quran-reader/src/i18n/index.ts:21), App theme initialization, volume helpers and [palette snapshots](/D:/Holy-Reader/quran-reader/src/hooks/useColorPalette.ts:4) read/write localStorage directly. No root error boundary is present. The denied-storage probe confirms the palette startup snapshot throws SecurityError.

**Impact:** storage restrictions can break reader initialization or a setting change instead of merely preventing preference persistence. This is different from malformed preference values, which some helpers already handle.

**Change:** use a protected preference adapter with validated defaults and an in-memory fallback when persistence fails. Apply it to initialization as well as controls. Add a root render recovery boundary with a neutral reload/reset action; the boundary alone cannot catch an exception thrown before React mounts.

**Acceptance:** denied reads, denied writes, quota errors and invalid saved IDs/numeric values leave reading usable. Preferences remain optional. No raw storage exception is displayed to readers.

### F06 P2 Accessibility and localized playback affordances have gaps

**Confirmed behavior:** [PageReader's per-verse actions](/D:/Holy-Reader/quran-reader/src/pages/PageReader.tsx:374) do not receive playing state. The probe starts verse 1:1: the footer correctly shows Pause, but that verse's action still shows Play and announces Play verse 1:1 even though clicking it pauses.

**Additional source findings:** [ChapterVerse translation paragraphs](/D:/Holy-Reader/quran-reader/src/components/ChapterVerse.tsx:27) lack a lang attribute, so a Finnish/English translation inherits the UI language for assistive technology. MiniPlayer previous/next titles are hard-coded English. Some icon controls rely on title/symbol rather than an explicit localized aria-label. System dark preference is read during render but has no change subscription, so JS labels/background notes can lag behind CSS when the OS setting changes while the tab is open.

**Change:** pass the actual selected verse playback state to Page actions; mark each translation with its content language (fi-legacy maps to fi); localize remaining transport labels and make their accessible names explicit. Subscribe to system colour-scheme changes where JS depends on them.

**Acceptance:** the same verse announces Play/Pause correctly in both modes; switching UI language does not change the spoken language of translation content; keyboard and screen-reader checks pass in EN/FI/AR; OS theme changes update labels and appearance consistently.

### F07 P2 Hosted audio is labelled Offline without offline availability checks

**Evidence:** [ChapterPage.tsx](/D:/Holy-Reader/quran-reader/src/pages/ChapterPage.tsx:229) considers a root-relative source local and displays settings.local at line 392. The English/Finnish label is Offline. These URLs refer to files on the website's server. There is no service-worker/cache-installation flow establishing device-side offline availability.

**Impact:** a deployed reader can promise Offline for an MP3 that still needs a network request to its own host. Serving verified audio from public is valuable, but it is not the same as downloading it onto the reader's device.

**Change:** use accurate labels such as Hosted here and External source. Keep true offline functionality as a separate feature with verified asset caching if it is wanted; a PWA is not a prerequisite for releasing an online reader.

**Acceptance:** hosted-source selection no longer claims device offline availability. Any future offline claim is tested after disabling the network and restarting/reopening the intended reading path.

### F08 P2 Cache and preloading limits need clearer ownership

**Evidence:** the JSON cache has no size/eviction policy; visited chapter resources remain for the tab lifetime. [AyahPlayback.cancel](/D:/Holy-Reader/quran-reader/src/utils/ayahPlayback.ts:83) clears the warm media pool on every start, including normal advance to the next verse. The standalone pool can retain overlap, but the app's transition clears it before preparing the following pair.

**Impact:** long browsing sessions can accumulate decoded JSON. Preload requests are bounded to two elements but native download/cache reuse is browser-controlled; clearing warm elements can reduce the benefit. Tests demonstrate requests/source selection, not guaranteed downloaded bytes or gapless audio.

**Change:** profile representative mobile sessions before optimizing. Add an explicit JSON cache policy if memory warrants it; keep useful shared catalog data. For buffering, measure network/playback gaps and retain a matching warmed source through handoff where supported, without changing the foreground timing clock. Avoid promising gapless playback.

**Acceptance:** memory remains reasonable over extended navigation; only the intended upcoming sources are requested; stop/navigation release work; no stale preload changes foreground audio; buffering is measured on real devices.

### F09 P2 UI structure and compiler safeguards need consolidation

ChapterPage is approximately 784 lines and PageReader 475, combining loading, playback coordination, preferences, layout and interaction logic. Several dense one-line components make transition review harder. index.css is about 1,500 lines and contains overlapping generations of verse/layout rules; palette corrections rely on additional specificity. Desktop and mobile controls share some components, but their state and behavior are not uniformly factored.

The UI follows a recognizable tokenized layout pattern, but there is no enforced single component/style contract. The TypeScript configuration enables useful checks such as unused variables, but **strict and strictNullChecks are not enabled**. Strict 100% coverage is not strict TypeScript. An oxlint configuration exists but no lint command/release-gate integration was found in the app package.

**Change:** after the recovery fixes, extract mode-specific controllers/hooks and smaller toolbar/settings sections. Make playback transitions explicit in types before considering another state library. Consolidate CSS by component, including foreground/surface tokens, and remove obsolete selectors only after visual checks. Introduce strict compiler and lint checks incrementally. Do not make a large framework/CSS rewrite a last-minute release dependency.

**Acceptance:** layout and playback tests remain stable through small refactors; current palettes, RTL positions and mobile single-row controls remain unchanged; compiler/lint checks are reproducible in the release pipeline.

### F10 P3 Deployment constraints and documentation need one current contract

The configuration exposes VITE_BASE_PATH, but runtime data/audio requests use root-absolute paths. The deployment guide correctly recommends the web root; a subdirectory deployment is not established merely by setting Vite base. Public data is approximately 56.25 MiB, including about 27.87 MiB of retained chapter timelines/source evidence that the current player does not consume. Normal build output is roughly 62.5 MB before transfer compression. These files are not all fetched on initial page load.

README and the opening production-readiness summary still contain older counts such as 340 tests / 90 browser cases and historical statements about green gates. Later appendices tell a different current story. Also, test:all and verify:release do not have identical scope; the latter is the more relevant current verse-audio production verification entry point. Several optional commands require the external workspace/raw archive and are not reproducible from the app folder alone.

**Change:** put one current acceptance summary first and move dated results below it. Document a single release command, supported root-hosting contract, exact metadata/media cache behavior and optional-tool prerequisites. Relocate retained public historical files only after consumer migration; the verified archive is preservation, not completed removal. Use atomic deployments and a rollback artifact.

**Acceptance:** a maintainer can build and verify the exact release without interpreting historical notes; required URLs are root-correct; manifests match served bytes; old/new public JSON cannot be accidentally mixed by caching or partial upload.

### F11 P3 Operational and editorial acceptance remain explicit responsibilities

The app depends on external provider MP3s for most verses and on Google-hosted Arabic fonts. Font fallback exists, but third-party availability, network/privacy choices and buffering affect the experience. No deployed host configuration is included here to establish compression, security/cache headers, MIME types, byte ranges or monitoring. The installed dependency audit is clean at this review date; a clean dependency installation on a fresh runner was not performed.

Finnish experimental translation is labelled, which is good. Structural tests and source hashes cannot establish the editorial accuracy of scripture translations or reflections. Likewise, 122 unsafe entries in the optional chapter-source projection are not 122 current live-player failures, and none should be silently repaired to make a dashboard green.

**Change:** explicitly accept the selected content editions and attribution, keep experimental labelling, and decide whether to self-host fonts. Verify actual hosting/CDN behavior and choose a simple support/rollback procedure. Preserve technical diagnostics in development/debug mode; use neutral reader recovery rather than exposing stack traces. Do not add automatic invasive telemetry just to close this review.

## Release gates separate from source findings

| Gate | Required outcome |
|---|---|
| Scope | Freeze the current verse player or explicitly finish/accept the chapter adapter; do not imply prototype features are shipped |
| Reliability | Fix F01/F02 and pass regression tests for hung requests and catalog recovery; address or explicitly accept P2 items |
| Browser | Run all 92 current cases against the final production build, then review desktop/mobile visual and keyboard behavior |
| Safari | Complete the user's separate real Safari/iPhone listening, seek, Basmala, pause/resume, volume and scroll checks against the same artifact |
| Hosting | Verify final HTTPS host, JSON/MP3 MIME, missing-file behavior, Range support, cache invalidation, local-library mapping and provider fallback |
| Reproducibility | Fresh locked dependency installation, build/data verification, release fingerprint and rollback backup/artifact |
| Content | Accept edition/experimental status and document known timing/repetition limitations without inventing metadata |

Passing Safari alone cannot close a network-recovery defect or validate a host that has not been tested. Conversely, the chapter experiment's unresolved metadata is not a reason to destabilize the already isolated verse player at the last minute.

## Suggested implementation batches

1. **Recovery fixes:** F01 and F02 first. Add real regression expectations for timeout/Retry rather than retaining the review probes' assertions of broken behavior. Include the small Page cache-retry fix in the same recovery batch if feasible.
2. **Small public-facing fixes:** safe preference storage, Page play-state labels, translation lang attributes and accurate hosted/external audio labels. These can be isolated and tested without changing the audio source strategy.
3. **Release verification:** refresh the current docs/status, run the production browser suite, finish the separate Safari tests, and verify the chosen host. Freeze/fingerprint the accepted build and keep a rollback copy.
4. **After acceptance:** cache/preload profiling, compiler/lint tightening and page/CSS decomposition. Continue chapter-source development only after its two HTML tools have been listened to and the specific source limitations accepted.

## Reproduction and verification commands

From D:/Holy-Reader/quran-reader:

~~~powershell
# Existing application gates
npm run test:coverage:100
npm run build
npm run metadata:pages:check
npm run check:audio:ayah
npm run check:chapter-names:fi

# Review-only fault evidence, outside the app's normal suite
npx vitest run --config ../workspace/quran-reader-tools/production-review.config.mjs

# Final production-build browser run plus code/data gates
npm run verify:release

# With a real deployed acceptance host
npm run verify:release -- -BaseUrl https://YOUR-HOST/
~~~

The eight review probes deliberately assert the current faults so the evidence is reproducible. Convert the relevant cases into correct-behavior regression tests when fixing them; do not count these eight as proof the defects are solved. Browser launch here returned spawn EPERM. No public deployment or application fixes were made as part of this review.
