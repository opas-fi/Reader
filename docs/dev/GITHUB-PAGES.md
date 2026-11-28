
Publish the contents of dist, not an extra enclosing dist folder.

The build uses /quran-reader/. Changing your GitHub username needs no rebuild. Changing the repository name requires setting VITE_BASE_PATH in the source and rebuilding—don’t edit compiled files.

Exact commands and publishing instructions: DEPLOY-README.txt (/D:/Holy-Reader/V0.46-dist/DEPLOY-README.txt). Nothing has been pushed.

---------

# GitHub Pages — repository-path candidate

Updated 27 November 2026. Placeholder repository name: **quran-reader**. Nothing has been published. Replace this name with the exact, case-sensitive repository name when it is ready.

## Paths and routing

The default remains root hosting at / for local development. For a Pages project site set VITE_BASE_PATH=/quran-reader/. Example published URL: https://YOUR-USERNAME.github.io/quran-reader/#/chapter/1. Home is #/home; direct Chapter/Page links and refresh use HashRouter, so the server only serves the directory index. Do not add the repository name to the HashRouter basename or to route definitions.

For a username.github.io root site or a custom domain served at its root, use /. The base setting must start and end with /; ambiguous, relative and URL-form values are rejected. The placeholder is not hardcoded as the default app base.

JSON requests, generated manifest requests, local verse MP3s, Basmala and warm-file playback use the configured base. Logical metadata paths, validation, cache keys and provider URLs stay unchanged. Vite handles built JS/CSS/favicon URLs. Source JSON must not be rewritten for deployment.

## Build and preview the placeholder site

From the app directory, in PowerShell:

~~~powershell
$env:VITE_BASE_PATH = '/quran-reader/'
$env:READER_AUDIO_MODE = 'provider'
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
~~~

Open http://127.0.0.1:4173/quran-reader/. Provider mode keeps the Pages artifact small and streams the paired verse MP3s. Bundled mode can publish verified local verse files with their matching generated manifest, but verify total artifact size before publication. External-library mode requires a separately mounted server library and is **not supported by static GitHub Pages**; its Vite preview tests do not create that server on Pages.

Keep the base environment variable set while previewing that build. Stop preview before changing settings. To return to normal root development/build:

~~~powershell
Remove-Item Env:VITE_BASE_PATH -ErrorAction SilentlyContinue
Remove-Item Env:READER_AUDIO_MODE -ErrorAction SilentlyContinue
npm run dev
~~~

When ready, publish the contents of dist through a reviewed GitHub Pages Actions build. Do not upload the source folder, workspace originals, node_modules or reports as the site. The exact workflow/repository layout and actual HTTPS host acceptance remain pending.

## Verification

~~~powershell
npm run lint
npm run test:types
npm run test:coverage:100 -- --maxWorkers=1
npm run test:packaging
npm run test:pages:assets
npm run test:e2e -- --workers=1
npm run test:e2e:pages -- --workers=1
~~~

Run these with VITE_BASE_PATH unset in the calling terminal. The Pages-specific tests configure their own isolated prefix. The normal browser suite verifies root hosting; the separate Pages suite builds under /quran-reader/ at port 4175 and checks EN/FI/AR desktop/mobile entry, Home, Back, refresh, Chapter/Page links, verified local audio, Basmala and preloading. It requires the existing verified Mishari 1:1 and 112:1–4 pilot files. Media events are mocked in those browser tests; actual device listening remains a separate gate. All results stay outside the app under workspace/quran-reader-artifacts.

The asset test checks real HTTP delivery and MIME at the prefix in all three packaging modes and development, including missing-asset errors and local MP3 ranges. The existing root packaging suite is retained.

Current local evidence: 838 unit/component cases across 99 files, strict 100% coverage across 85 runtime modules; root packaging passed 3,345 requests; prefix asset checks passed. Browser execution and lint are blocked in the agent environment, so user execution is pending. The preceding root browser run passed 388/388 before these base-path source changes. Production/deployment is not yet approved.

Reference: https://vite.dev/guide/static-deploy#github-pages

## 28 November packaging correction

The current root browser run passed 388/388, zero failures/skips/flakes. The six Pages cases failed because an empty READER_AUDIO_LIBRARY override resolved to the app directory and emitted an empty local manifest. The default public/audio/ayah library now applies to empty overrides, matching existing unset-variable handling. A native regression failed before the correction and passed after it. Prefix HTTP checks now explicitly exercise the same empty override as the browser server; bundled/provider/external preview and development checks passed. Pages browser rerun remains pending; no acceptance assertion was relaxed.

## 28 November — optional reflection assertion

The next user Pages run completed every entry/navigation/audio/preload/Basmala action in all six cases. The final network assertion alone failed on 404s for undeclared EN/FI Surah 112 reflections. The test now derives the exact optional missing URLs from the published catalog and permits only their 404s. Other paths/statuses still fail. It also checks unavailable reflection buttons are disabled and no empty reflection is rendered. No runtime app source changed. Browser rerun remains pending.

## V0.46 delivery backup

Source: D:/Holy-Reader/V0.46/quran-reader. Static folder: D:/Holy-Reader/V0.46-dist/dist; ZIP: D:/Holy-Reader/V0.46-dist/quran-reader-pages.zip. Publish the contents of dist at the Pages branch root. Deployment instructions and URL-change/rebuild commands are in D:/Holy-Reader/V0.46-dist/DEPLOY-README.txt. This artifact is bundled for /quran-reader/ and includes 32 verified local verse recordings, with provider playback for absent files. Nothing has been pushed.

## Current backup — V0.47

Supersedes V0.46 for the audio-start/header follow-up. Source: D:/Holy-Reader/V0.47/quran-reader. Deployable files: D:/Holy-Reader/V0.47-dist/dist. ZIP and instructions are beside that dist folder. Uses /quran-reader/ with verified bundled local verse files and provider fallback. Old backups remain preserved. Change VITE_BASE_PATH in source and rebuild if the repository name changes.

## Current delivery snapshot: V0.48

Uses the original explicit seek to zero, with owner-confirmed unmuted playback and the Chapter header fix. Source: D:/Holy-Reader/V0.48/quran-reader; static folder/ZIP/instructions: D:/Holy-Reader/V0.48-dist. Base remains /quran-reader/. This supersedes experimental V0.47; see [release notes](../RELEASE-NOTES-2026-11-28.md) and [final test commands](V0.48-TEST-COMMANDS.md). No publication performed.
