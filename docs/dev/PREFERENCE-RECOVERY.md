# Preferences and render recovery

All runtime browser storage access goes through `src/utils/preferences.ts`. Do not add direct `localStorage` access in components, hooks or module initialization. The wrapper catches denied storage getters, denied reads/writes and quota failures. Technical diagnostics use the existing development / `VITE_DEBUG=true` console policy; storage failure does not open an error screen.

## Persistence and fallback

- Healthy reads use actual storage, so removals and external updates remain visible. The last successful read is retained in memory for a later read failure.
- Writes update the session value first. Successful persistence clears the unsaved override; failed writes retain a session override instead of allowing an older stored value to replace the user's new choice.
- In-memory choices survive component remounts and reader navigation in the same page. They are not guaranteed after a reload or in another tab. A later successful write resumes persistence for that key. Normal cross-tab palette behavior continues to use native storage events and the shared snapshot.
- The wrapper returns raw strings; consumers still validate choices. Do not assume a stored string is a supported setting.

Theme accepts light/dark/system; unknown values use system. UI language accepts registered languages and defaults to Finnish for unsupported/missing values, including before React mounts. Reciters must be in the UI catalog. Font level is an integer from -2 to 3. Backgrounds use the registered presets; palette defaults to Forest green. Translation choices retain supported unique entries, at most two, and default to Finnish experimental. Reflection choices are none/English/Finnish. Recent chapter numbers are bounded. Volume retains its finite clamping/mute behavior; blank/non-finite saved values default to full volume, and invalid previous-volume values default to one. Boolean display choices default to visible unless explicitly false.

Language registration still requires its translation resource and `SUPPORTED_LANGUAGES` entry. Unsupported language codes are now normalized to Finnish rather than persisted as unusable UI choices; tests explicitly verify this R05 contract.

## Render boundary

`ReaderErrorBoundary` wraps the router in `App`. Unexpected rendering/lifecycle failures show a short localized prompt, focused Retry button and Chapters link, without an exception message, HTTP code or stack trace.

Retry remounts the reader subtree on the same route; the Chapters link sets the Home hash before remounting. Neither action deletes preferences. Persistent faults may recur on Retry; returning to Chapters provides another route. The boundary is not a catch-all for event handlers, asynchronous callbacks or module-import failures. Storage access is therefore protected separately, including i18n startup; existing fetch/playback recovery remains responsible for asynchronous failures.

`main.tsx` passes `readerRootOptions` to React's root. Caught render diagnostics follow the same dev/debug-only logging policy instead of React's default caught-error console reporting. Ordinary unit mounts simulating faults should pass the same options so the test exercises that production policy.

See [R05 verification](R05-VERIFICATION.md) for evidence and [test commands](TEST-COMMANDS.md) for the full production-browser check.
