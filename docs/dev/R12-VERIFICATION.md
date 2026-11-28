# R12 — enforced TypeScript and lint checks

21 November 2026. Status: verification pending the current production-browser run.

## Enforced scope

App and build-node TypeScript configurations now enable strict, noImplicitReturns and noImplicitOverride; the test configuration inherits the app flags. tsc -b checks app/bootstrap, component/unit tests, e2e tests, Playwright and Vite/build-plugin code. The existing no-unused/erasable-syntax/fallthrough checks remain. Vite uses the typed vitest/config defineConfig so its previous ts-ignore is removed. No new type suppressions or coverage exclusions were introduced. Existing dependency declaration skipLibCheck is unchanged; this does not claim every dependency or JavaScript script is strictly typed.

The user installed Oxlint 1.94.0; package-lock records the tool and native packages. npm run lint scans src, e2e, scripts and root TypeScript build/config sources, with zero permitted warnings. React hook correctness and component-only exports are enforced, and TypeScript suppression comments are checked. The final scan reports zero diagnostics across 201 files / 117 active rules. This is the declared ruleset, not a claim that every possible lint rule is enabled. JavaScript scripts receive lint checks; PowerShell gates are exercised separately.

The supported toolchain is Node 24 and PowerShell 7, already required by the guide. package.json now declares the Node major range, and release verification rejects a different major. Verified here: Node 24.14.1 / npm 11.21.0. Locked installation remains npm ci; no runtime dependency was added.

## Findings corrected

The first lint scan recorded 21 diagnostics (r12-lint-before.json). Helper exports moved out of component modules: audio origin classification, introduction HTML rendering, last-visited persistence and React root error options. All consumers/tests now use their utility modules; HTML sanitization and dev/debug-only technical diagnostics are unchanged.

Callback refs in the clock/modal hooks update during layout effects rather than render. Prop/route-owned state uses useResettableState, which resets when its owner key changes and ignores late setters from an old owner. Its initial snapshot remains stable for request effects; this preserves immediate cached content without redundant async cached updates or effect-reset cascades. Cached/uncached loads, explicit retries, expected translation counts and stale results retain their original behavior.

Chapter selected-verse synchronization now follows playback position notifications directly. Requested verse links are validated against loaded verses and fall back to verse one. Chapter menus/reflections/visible-verse state reset with the chapter; Page mode clears selected tools/input/position when its page/display owner changes while preserving translation preferences. MiniPlayer fallback state/progress are scoped to the source. No timers, media URLs, Basmala rules, provider timestamps or preload policy changed.

The error boundary explicitly marks overridden members. A test setter uses a proper void body, an unused catch binding is removed, and an intentionally stalled route callback explicitly returns void. Hook dependencies include owner-scoped setters. No lint rules were disabled to obtain a green scan; component-only exports were strengthened from warning to error.

## Regression and gate evidence

Two owner-state tests cover lazy/value initialization, reset/revisit behavior, functional/no-op updates, stable initial snapshots and ignoring late callbacks. Three cold-link cases cover missing/zero/non-numeric verse links and correct Basmala selection. Existing recovery, source, timing, cache, copy, reflection, keyboard and reader assertions remain. Full unit result: 604/604 across 72 files, strict 100% coverage across 72 runtime modules (1688 statements, 1336 branches, 509 functions, 1349 lines). Earlier near-complete coverage runs failed the unchanged 100% threshold until the cold-link loading branch had a meaningful regression.

npm run test:tooling exercises actual native commands against retained fixtures outside the app. Valid lint/types examples must pass; conditional hooks and setter returns must fail lint. The strict compiler must reject null-to-string, implicit any, missing returns and missing overrides (TS2322/7006/7030/4114). It also extracts the actual release command wrapper and proves a real child command exit 19 becomes a failed verification. Reports/probes are under workspace/quran-reader-artifacts/reports/r12-tooling-probes.json and workspace/quran-reader-artifacts/tooling-probes.

verify:release now runs lint, types and tooling probes before its existing data/coverage/build/production-browser sequence, preserving environment restoration and failure propagation. test:all also gains those prerequisites without dropping its existing checks. build already runs the now-strict compiler. Focused commands remain focused; they are not aliases for complete release acceptance.

Four new browser cases (two cases in both projects) verify Chapter panel/reset/Escape behavior after navigation and invalid verse links, plus Page translation preference preservation while page-owned tools clear. Discovery passes; actual execution is pending. The prior R11 candidate passed 194/194 browser cases and its real 24-chapter cache/heap profile, with all 185 source hashes matched before R12. That result does not certify the current changed candidate.

## Commands

```powershell
npm run lint
npm run test:types
npm run test:tooling
npm run verify:release
```

The full command now includes 198 browser cases. For focused diagnosis use test:e2e with --workers=1 --grep "ownership". The full current run remains necessary. Real Safari/audio, screen-reader, Firefox manual layout and hosted release acceptance remain separate.

Evidence: r12-unit.json, r12-focused.json, r12-lint-before.json, r12-lint-final.json, r12-tooling-probes.json, r12-installed-tree.json and r12-verification.json under workspace reports. Positive compiler/build/lint/tooling checks pass. Initial strict-only app/test/node baselines passed; additional override checking exposed the two missing boundary modifiers. Additional implicit-return checking exposed the stalled route callback. Source fingerprints are recorded for the final candidate.

References: [Oxlint guide](https://oxc.rs/docs/guide/usage/linter.html), [Rules of Hooks rule](https://oxc.rs/docs/guide/usage/linter/rules/react/rules-of-hooks.html). Actual installed behavior is verified by the local probes above.

Acceptance recorded 21 November: user full release run passed 612 unit cases and 210 production-browser cases without skips/flakes; all r13-ready-verification.json hashes matched. R12/R13 are Done. Evidence retained as r13-user-612-passed.json and r13-browser-210-passed.json. Subsequent R14 edits require fresh acceptance and do not inherit this pass.
