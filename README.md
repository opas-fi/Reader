# Holy Quran Reader

[GitHub Pages base configuration and tests](docs/dev/GITHUB-PAGES.md): placeholder /quran-reader/, root default unchanged.

The app opens directly at Surah 1 without autoplay. Use the Home icon in either reader header to open the landing page, search and resume controls at #/home. [Entry behavior and verification](docs/dev/READER-FIRST-ENTRY.md).

Responsive React/TypeScript Quran reader with Chapter and 604-page reading modes, English/Finnish/Arabic UI, translations, Finnish/English reflections and word-highlighted verse-MP3 playback. Reciters: Mishari Alafasy (7) and Abdur Rahman as Sudais (3). Tafsir actions remain disabled until local content is supplied.

Version 0.4.0 is a pre-production beta. [Release status](docs/RELEASE-STATUS.md) is the authoritative current verification summary; backup names are not release certificates.

## Install and run

Use Node 24, npm, PowerShell 7 and a modern browser. From the app directory:

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open http://127.0.0.1:5173/#/chapter/1 or http://127.0.0.1:5173/#/page/1. Stop with Ctrl+C. See [all current commands](docs/dev/TEST-COMMANDS.md).

## Verify and build

Install Chromium once, then run the single release verification command:

```powershell
npm run test:e2e:install
npm run verify:release
```

This checks documentation, lint, strict types, tooling probes, metadata/source consistency, all packaging modes and HTTP/module checks, full 100% unit coverage, a fresh production build and the production-browser suite. See [prerequisites and acceptance limits](docs/dev/PRODUCTION-READINESS.md). A browser-launch error is a failed check. Real Safari/device listening and hosted HTTPS acceptance remain separate.

For a build without release verification:

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

By default only the verified verse library under public/audio/ayah is copied to dist. For a large library use the [audio deployment guide](docs/dev/AUDIO-DEPLOYMENT.md); do not manually maintain generated dist files. The runtime supports root hosting; deployment-prefix work is tracked separately.

## Documentation

- [User guide](docs/user/README.md)
- [Developer guide](docs/dev/README.md)
- [Run, download and test commands](docs/dev/TEST-COMMANDS.md)
- [Audio downloads and source debugging](docs/dev/VERSE-AUDIO-DOWNLOAD.md)
- [Workspace boundaries and optional tools](docs/dev/WORKSPACE.md)
- [Debugging examples](docs/examples/README.md)
- [Local Tafsir handover](docs/dev/LOCAL-TAFSIR-HANDOVER.md)
- [Word index and contextual learning](docs/dev/CONTEXT-LEARNING.md)

Normal builds need the source, lockfile and published public data. Optional workbench commands require ../workspace/quran-reader-tools; source consistency verification additionally requires ../ayah-timing-data, and page/juz verification requires ../planning/prompts/new/metadata/verses.js. Generated test/coverage/review results live outside the app in ../workspace/quran-reader-artifacts. No FLAC is required by the runtime.

For audio debugging in the browser Console:

```javascript
document.querySelector('audio')?.currentSrc
```

A served /audio/ayah/ URL is local; a verses.quran.com URL is the provider fallback. Playback uses individual-verse MP3s and matching relative timestamps. Basmala uses the reciter's 1:1 MP3 except for Surahs 1 and 9; starting mid-Surah adds no prefix.
