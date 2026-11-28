# Local playback and Chapter header follow-up

28 November 2026. Candidate correction after V0.46; backups are unchanged.

The reported local MP3 is loaded, volume 1/unmuted, and direct play() fulfills. No invalid URL, file/codec failure or current buffering is evidenced. Exact app-button failure still needs browser/listening confirmation.

The start sequence now avoids a redundant seek to zero on an already-zero, non-seeking verse file. Other seeks still wait for completion; cancellation and wrong-position checks remain. Rejected initial/resume play promises are logged only through the existing development/VITE_DEBUG diagnostic policy. Source timing metadata is unchanged.

The desktop Chapter rail reclaims the verse-control offset and allocates more space for the Surah selector. Its regression measures text plus native-field padding at 1025/1280/1920 pixels in EN/FI/AR and checks horizontal overflow. Device-specific follow-up may still be needed for the reported viewport.

New real-local-playback.spec.ts intentionally uses no media mocks: both reciters and local 1:1/112:2 must start from the main button, advance the browser clock, and pause. It requires the verified local pilot library. These tests establish browser decoding/progress, not audible Safari/device approval.

Run:

~~~powershell
npm run test:e2e -- e2e/real-local-playback.spec.ts e2e/chapter-header-name.spec.ts --workers=1
npm run test:e2e -- --workers=1
~~~

After refresh, press the app Play button and listen. If it remains silent, inspect development console messages beginning [Quran Reader] audio.play or audio.resume, and capture readyState/networkState/seeking/currentTime along with the main button label. Do not report this as fixed solely because a mocked suite passes.

Validation: 841/841 unit/component cases across 99 files passed, strict 100% statements/branches/functions/lines across 85 runtime modules. Types, docs and build passed. Browser discovery: 402 existing/new root cases; execution blocked here by spawn EPERM. Actual Play-button listening and the new real-media/header browser cases remain pending.

## V0.47 follow-up — confirmed playback

Owner confirms app-button audio is audible after refresh. The 14 focused browser cases passed with zero failures/skips/flakes: eight real-media playback cases and six Chapter-header text-fit cases. Unit/component suite: 841/841, strict 100% across 85 runtime modules. The full 402-case browser suite and six Pages cases have not been rerun after this follow-up; earlier full runs belong to the preceding candidate.

The candidate avoids setting currentTime=0 when a verse is already at zero and not seeking; genuine seeks/rewinds still wait for completion. The original stopped state was loaded/unmuted with no active seek, and direct play fulfilled. Removing the redundant seek is the leading explanation for the recovery, but the original browser event/rejection trace was not captured, so exact causality is unproven. Dev-only play rejection diagnostics and unmocked clock/progress regressions were added.

Desktop Chapter header now gives the selected Surah more space while keeping the rail on one row. Source and bundled /quran-reader/ artifact are saved separately as V0.47; V0.46 remains unchanged. Package version stays 0.4.0 beta.

## Owner correction — restore explicit seek

The owner reports that audio may have been muted during the original failure. No-op seeking was not established as the cause. At the owner’s request, restored the original explicit currentTime=0 seek, retaining seek completion/cancellation checks, the header fix, real-media tests and dev-only rejection diagnostics. Focused tests: 44/44 pass; types pass. Await an unmuted app-button listening check before final replacement backups. The interrupted V0.47 snapshots contain the prior experimental no-op-seek candidate and must not be published as the newly restored version.
