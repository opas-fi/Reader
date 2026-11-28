> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Check where audio comes from

Both the main app and the audio review page now use paired verse MP3/timings and prefer verified local verse copies. In the app, localhost `/audio/ayah/...` identifies app-served media. The standalone review page opened directly from disk uses a `file:///...` URL instead.

After downloading local verse MP3s, regenerate the review page and open the new copy:

```powershell
Set-Location D:\Holy-Reader\quran-reader
npm run review:audio:ayah
Start-Process .\reports\audio-review.html
```

Choose the reciter, Surah and verse, then play. The label beneath the audio controls says **Local file**, **App server**, or **External**, followed by the actual address.

For an independent check, press F12, choose Console, and run:

```javascript
document.querySelector('audio')?.currentSrc
```

Examples:

- `file:///D:/Holy-Reader/quran-reader/public/audio/ayah/7/114001.mp3`: your downloaded local file, when the review HTML is opened directly.
- `http://localhost:5173/audio/ayah/7/114001.mp3`: served by your app from local assets during development.
- `https://verses.quran.com/Alafasy/mp3/114001.mp3`: streamed from the external provider.

Check **after pressing Play**. Before the audio loads, the result may be empty or briefly show the preceding source. The provider address displayed under metadata evidence identifies the original recording; it does not override what `currentSrc` reports.

For the 112–114 pilot, those verses and `1:1` should be local for both reciters after the download and rebuild. An undownloaded verse such as `2:1` should remain external. If a downloaded verse is still external, close the old review tab, regenerate/reopen the HTML and check for a local verification warning. Whole-Surah MP3 files do not count as downloaded verse files.

The full [download and troubleshooting instructions](../dev/VERSE-AUDIO-DOWNLOAD.md) include the pilot commands. Please report reciter, verse, exact `currentSrc`, and any audible delay or drift when testing.

## Hosting labels

Settings use Hosted here / External source (localized). Hosted here includes root-relative URLs and absolute URLs on the same origin; it describes server delivery, not offline availability on your device. The current audio URL remains the authoritative debugging check. An unknown/unassigned source has no badge. Page mode shows its badge after a source is assigned.
