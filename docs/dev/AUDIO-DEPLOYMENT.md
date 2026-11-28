# Deploy verse-MP3 audio

The live reader uses individual verse MP3s with matching relative timings. Current build modes produce a manifest consistent with their served media. Historical chapter JSON and old recording/inventory manifests are excluded. [Release status](../RELEASE-STATUS.md) records acceptance; [R15 evidence](R15-VERIFICATION.md) covers packaging.

Use HTTPS. Root hosting remains the default; the repository-path candidate uses VITE_BASE_PATH (for example /quran-reader/). Hash routes need no server route rewrites. See [GitHub Pages settings and acceptance](GITHUB-PAGES.md). Pages supports bundled or provider-only packaging, not a server-mounted external library.

## Bundled library — default

```powershell
npm run download:audio:ayah -- --reciters 7,3 --from 112 --to 114 --include-basmala --delay-ms 2000
npm run build
```

With no packaging overrides, verified public/audio/ayah MP3s and their receipts are copied to dist/audio/ayah. The emitted ayah-audio-manifest.json matches those verified files. Absent verse entries use their exact provider URLs. The app still builds and streams providers if no local library exists.

## Persistent external library

```powershell
npm run download:audio:ayah -- --reciters 7,3 --from 1 --to 114 --include-basmala --delay-ms 2000 --out D:\Holy-Reader\audio-library\ayah
$env:READER_AUDIO_MODE = 'external'
$env:READER_AUDIO_LIBRARY = 'D:\Holy-Reader\audio-library\ayah'
try {
  npm run build
  npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
} finally {
  Remove-Item Env:READER_AUDIO_MODE -ErrorAction SilentlyContinue
  Remove-Item Env:READER_AUDIO_LIBRARY -ErrorAction SilentlyContinue
}
```

Build verifies the external files and receipts against current verse metadata, then emits a matching manifest without copying MP3s. Partial libraries are supported; absent entries use providers. An empty or invalid external library fails the build. Preview mounts this library for local verification and rejects a library that differs from the built manifest. Stop preview with Ctrl+C.

For deployment, publish dist and configure the real host to serve this persistent library at **/audio/ayah/**, preserving reciter directories 7/ and 3/ and six-digit filenames. The preview mount is not included in a static dist deployment. Keep receipts with the library for future verification. Do not manually add or replace files in generated dist. The optional older manifest publisher is retained for existing tooling, but current external builds need no post-build publisher.

## Provider-only build

```powershell
$env:READER_AUDIO_MODE = 'provider'
try { npm run build } finally {
  Remove-Item Env:READER_AUDIO_MODE -ErrorAction SilentlyContinue
}
```

This emits an empty verse manifest and omits audio. No manual JSON repair is needed. Network/provider availability remains an external dependency. READER_COPY_AUDIO=false is a compatibility alias for this mode. Do not combine it with explicit bundled mode. READER_AUDIO_LIBRARY is accepted only in external mode. Remove previous packaging overrides before selecting another mode.

## Verification and host policy

```powershell
npm run test:packaging
npm run verify:release
```

Use the default bundled mode and pilot for the complete regression suite; the packaging command independently checks all modes in isolated outputs and restores its environment. It verifies served JSON/media bytes, manifest coverage, MIME, range responses, missing-resource behavior, and identical app JS/CSS across modes. The actual deployed host still needs its own acceptance.

Configure application/json for JSON, audio/mpeg for MP3, byte-range responses for seeking, and HTTP errors for missing JSON/media. Never return index.html with HTTP 200 for a missing asset. Use appropriate cache/version policy for updated manifests/media and verify cross-origin requirements if applicable. Inspect document.querySelector('audio')?.currentSrc and DevTools Network.

The optional current host checker is:

```powershell
node ../workspace/quran-reader-tools/scripts/check-ayah-preview.js https://YOUR-HOST/
```

It compares against the local pilot; larger external libraries need corresponding source/byte verification. Complete actual Safari/iPhone and desktop listening, seek/pause/Basmala/volume/buffering tests. No real deployment host has been supplied. Hosted here describes same-origin server delivery, including an external library mounted at the same URL origin; it does not promise device offline storage.
