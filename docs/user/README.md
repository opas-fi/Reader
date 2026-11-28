> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Holy Quran Reader — User Guide

Current version: **v0.4.0**, a pre-production beta. See [release status](../RELEASE-STATUS.md), [local examples](../examples/README.md) and [the learning-mode proposal](LEARNING-PROPOSAL.md).

When your theme is System, appearance follows live OS light/dark changes. A saved paper colour applies in light mode and returns when light mode resumes. An explicit Light or Dark choice stays independent of the OS setting.

## Start or continue reading

Opening the app takes you directly to Surah 1 without autoplay. Use the Home icon in either reader header to open the landing page, which provides a numbered contents index. On a first visit, choose Read or listen · Al-Fatihah. If a valid position is saved, Resume reading or listening shows the saved verse, or page plus verse, and returns there without starting audio. This shortcut remains available while the contents list loads or offers Retry; the Surah name appears when its metadata arrives. Older chapter-only saves show no invented verse position.

The opening hero has three sliding feature views: Holy Quran listening with synchronized Arabic word highlighting, available Finnish/English reflections, and Surah/Page browsing. Use Previous/Next, the three feature tabs, or a horizontal swipe on a phone. The tabs support arrow keys and Home/End. Views change only when you choose; reduced-motion preferences are respected, and normal vertical scrolling does not change the view. The reading entry stays in the same place while views change. The feature heading/icon and the large illustration also open the Surah reader at your saved verse, or Al-Fatihah on a first visit. If you last used Page mode, those icons open the matching Surah and verse; the main Resume action still restores your saved mode. Arrow and dot controls only switch feature views. Opening a reader does not start playback—choose Play to listen. Entry buttons open the reader; choose Play there to listen.

Use Find a surah by name or number above the index. You can search Finnish/English translated names, Arabic names, transliterations or a Surah number. Al-Fatihah and Al Fatihah both match. Clear the search to restore all 114 entries. Finnish accented letters retain their meaning.

Appearance in the Home header groups System, Light mode, Dark mode and the two colour palettes. On a phone it uses the sliders icon with a localized accessible name. System follows your OS appearance; you can return to it after choosing Light or Dark. Escape closes Appearance and returns focus to its opener; clicking outside closes it too. The language selector stays alongside it. These controls do not change the reader layout or audio timing.

## Read and listen

The front page shows translated Surah names in the primary translation language: Finnish and Finnish Legacy use Finnish names, while English uses English names. This includes Continue reading and name searches. With two translations, the first controls the names. UI labels have their own language setting; Arabic names and transliterations remain visible.

Choose a Surah from the numbered contents index or reader selector. If a link requests a verse that does not exist in that Surah, the reader selects verse 1. The UI is available in Finnish, English and Arabic. Changing UI language changes labels, copy tooltips and accessible button names while keeping controls in the same physical positions. Translation and reflection languages are independent of the UI language. Reading text carries its own language metadata for assistive technology: Finnish Legacy is identified as Finnish, English as English and Arabic as Arabic. Footer transport controls have names in your UI language.

On phones and tablets (reader widths up to 1024 pixels), the header and playback footer stay visible in both reading modes while the reading content scrolls between them. Expanding Surah information or enlarging text keeps those controls in place. Surah information is slightly smaller than verse translations and follows A+/A−, with a minimum readable size. Audio following and the up arrow scroll the Chapter reading pane; you can also focus a reading pane and use keyboard scrolling.

The footer Play button starts at the selected verse and continues to the end of the Surah. Continuous playback requests preloading for up to two upcoming verses and retains useful overlap when moving to the next verse. Buffering and pauses between files still depend on your browser and connection; gapless playback is not guaranteed. Pause/Play resumes the current verse or Basmala at the same position. Restart starts at verse 1. Choosing a verse while playing switches to that verse's recording; choosing one while paused changes the next playback selection. Previous/next Surah controls navigate between chapters.

Each verse now has its own MP3 and matching relative word timings. The current verse is tied to that file, so its clock cannot accidentally select an earlier verse in an overlapping chapter timeline. Several words may highlight together when the provider supplies one interval for that group. Untimed gaps show no active word. Timing coverage and speech alignment across the full catalog still require listening; automated tests do not certify every recording.

If audio preparation stalls, it stops waiting after 30 seconds and offers Retry. Retry keeps you in the reader; technical error details are not shown. Changing the page, Surah or reciter cancels the old playback preparation.

If chapter details cannot load, use Retry to restore the chapter selector, settings and player without leaving your verse. The header's chapter-list link remains available while details load or need retry. Verse text that has already loaded stays readable.

The reader also checks downloaded content before displaying it. Unusable required content offers Retry. If optional word data is unavailable, Arabic remains readable; unavailable reflections stay disabled without an empty box. Technical details remain outside the reading view.

Reading and settings still work if your browser cannot save preferences. In that case, choices last for the current page session and may be lost on reload. If the reader unexpectedly cannot open, Retry opens it again on the same page; Chapters returns to the chapter list. Neither action clears your settings.

When changing Surahs, open verse tools and settings close. In Page mode, changing pages clears per-verse tools while preserving the selected reading text and translation language.

In Page mode, the selected verse’s Play button changes to Pause while that verse or its Basmala is playing. Selecting another verse shows Play for that verse without interrupting current audio. Pausing, finishing single-verse playback or changing reciter returns the action to Play.

During long reading sessions, older reading data may be loaded again when you return to it. Text already displayed stays available while you remain on that view.

## Actions for one verse

In Chapter mode, each verse has:

- Play/Pause: listen to that verse only; it stops at the file's end. Use the footer for continuous reading.
- Reflection: open just this verse's reflection without enabling reflections for the whole Surah. The initial language is Finnish unless English was already saved. It expands below the verse and translation; close with X, Escape, or the same Reflection button. A matching verse translation appears if that language is not already displayed.
- Tafsir: greyed out until local English and Finnish tafsir is added.
- Copy Arabic: copy the original verse text.
- Copy translation: copy its currently displayed translation(s). When two are displayed, they are copied on separate lines.

Copy button tooltips and screen-reader labels follow the current UI language. A check mark confirms copying. If clipboard access is denied, a visible message appears; localhost or HTTPS is normally required.

## Page reading mode

Page mode displays one of the 604 canonical Quran pages with flowing text, not fixed printed line breaks. On desktop, use the Chapter/Page switch in the footer. On mobile, choose Page mode in Settings. The header Surah selector jumps to its opening page; page arrows, the page-number input and the Settings juz selector provide further navigation.

If page content or your selected translation cannot be used, Retry fetches replacement content without changing the page or language. The reader does not substitute another translation.

Play starts at the first verse on the page and stops after its last verse. A page crossing Surahs continues through each included verse, including Basmala where appropriate. Pause/Play resumes the same file and position. Settings includes the reciter, display language, reflection and text size. Changing reciter/page cancels pending or active playback.

Tap a verse number to open that verse's actions above the single footer row. Play there listens to one verse only. Reflection and Copy Arabic work for the selected verse; Copy translation is offered when Translation is displayed. Close the actions with X. The normal page-reading surface and footer remain intact.

Dense pages scroll rather than shrinking text below readable sizes. During playback the active word follows within the available reading viewport, without scrolling back to the verse beginning at untimed gaps.

## Translations, reflections and appearance

Chapter mode offers a primary translation and optional second translation. Page mode displays one language when Translation is active. Finnish is the initial choice; English and legacy Finnish are also available. Swedish is not currently offered.

Show reflections enables reflections throughout the Surah and hides individual Reflection buttons to avoid duplicate views. When on, choose Finnish or English. Turning it off keeps the remembered language. Existing reflections cover chapters 1–3 and verses 1–6 of chapter 4; unavailable verses add no inline content; when global reflections are off, their individual Reflection button is grey and disabled. Reflection text follows readable text sizing.

View provides A−/A+, Arabic/translation visibility and named background choices. Theme, background and reader preferences are saved locally. Surah information expands formatted headings and paragraphs. Both its preview and expanded text follow the translation text-size setting, including A−/A+; long text wraps on small screens.

## Basmala and volume

Before verse 1 of a Surah other than 1 or 9, playback uses the selected reciter's complete `1:1` MP3 as Basmala. Al-Fatihah already starts with `1:1`, so it is not repeated. Surah 9 has no Basmala prefix. Starting at a later verse goes directly there. Page playback applies the same rule when crossing a Surah boundary.

The speaker control adjusts volume or mutes. Volume and pause/resume remain consistent through Basmala and verse changes.

## Local and external audio

The app prefers verified **individual-verse MP3s**, then uses the exact external verse MP3 if no local copy is registered. It never substitutes an old whole-Surah MP3 or FLAC for the new verse timings.

The current local pilot contains `1:1` and every verse in 112–114 for both reciters (32 files total). Other verses stream unless additional exact verse files are downloaded and the server/build manifest refreshed. Missing/invalid metadata and playback failures are shown; a failed local playback does not silently switch to another recording.

Audio settings show **Hosted here** for files served from this app’s host and **External source** for a provider recording, in your UI language. Page settings show the label after an audio source is assigned. Hosted here describes the server; it does not mean the file is saved on your device. Streaming requires the internet. Local assets alone are not a full offline/PWA guarantee. Rebuilding replaces `dist`, so persistent media should be managed through the supported library/deployment workflow.

## Debugging and reporting

After starting audio, open the browser Console and run:

```javascript
document.querySelector('audio')?.currentSrc
```

`http://localhost:5173/audio/ayah/...` means an app-served verse asset. `https://verses.quran.com/...` means the provider recording. The independent review page, when opened from disk, uses `file:///.../public/audio/ayah/...` for verified local files. Before playback starts the value may be empty or still show the preceding source.

Chapter desktop Reciter settings and Page settings also expose the audio source URL. DevTools Network → Media shows the actual request and cache/range information. See [audio-source checks](AUDIO-SOURCE-CHECK.md) and [download/debug instructions](../dev/VERSE-AUDIO-DOWNLOAD.md).

For an audio problem, include mode, reciter, Surah/verse, currentSrc, approximate file time, whether you started there or continued from an earlier verse, and what was heard/highlighted. The user accepted the new source for Surahs 37 and 60 in the independent reviewer; the refactored main app and wider catalog still need browser/listening acceptance. Existing structural flags from old chapter timelines are historical diagnostics, not current audible failure counts.

Developer commands and release limits are in [TEST-COMMANDS.md](../dev/TEST-COMMANDS.md) and [migration notes](../dev/AYAH-PLAYBACK-MIGRATION.md).

## Verse layout and availability

On desktop, Arabic is on the right and western translation on the left of the same verse row. On mobile the order is Arabic, translation, reflection, then verse actions. Settings-enabled reflections span beneath both desktop columns. Translation and reflection text share the View font-size controls; the default is larger for readability.

Translation choices are ordered Finnish Experimental, Finnish Legacy, then English. Swedish will be enabled only after its content is added. Experimental and Legacy are separate editions. Removed Swedish selections fall back to Finnish or retain another supported selection.

If a reflection is missing or blank in the selected Finnish/English language, the Reflection button is grey and cannot be clicked. No empty row, grey content box or copy control is inserted. To check the other reflection language, choose it in settings; availability updates for that language. The inline on/off switch controls display, not whether available per-verse content can be opened. Tafsir remains disabled until real local content is added. Copy Arabic and Copy translation labels follow the UI language.

## Loading recovery

If loading is interrupted, the reader offers a neutral Retry control rather than technical errors. For a selected translation, Translation · Retry reloads that edition; it does not silently switch the language. Page Retry reloads both the chapter list and page content. Technical details are reserved for development/debug Console. The green book favicon replaces the old development logo; refresh the page if the browser still shows its cached icon.


Continuous Play now requests the next two verse recordings in advance, within the current Surah or page range. The browser controls how much it buffers; an internet connection may still be needed for streamed verses. Individual verse Play stays single-verse. Click Reflection again to close its inline section; its language selector has explicit readable text and background styling.


The optional audio-review example now lets you click an Arabic word to hear its timed interval, then select another occurrence if it repeats. Shared multiword intervals are labelled and played together. This tool is separate from the reader. The Mishari 2:17 repeated-phrase fix is currently a review candidate in the two example pages; main-app timing is unchanged pending listening acceptance.


## Colour palettes

Forest green is the default palette. Classic light green remains available with pale alternating verse cards and softer, desaturated sage header/footer backgrounds. A saved palette choice is respected; choose Forest green once if Classic is already saved. On the home page open Appearance in the header, then Colour palette; in Chapter mode open View (or mobile Reader settings); in Page mode open Settings. The choice is saved across pages and reloads. Colour palette is independent of Light/Dark mode and the reading-background presets. Arabic/translation order, text sizes and playback are unchanged.

The current maintenance candidate preserves the reader layout and audio source/timing behavior while separating playback and mobile-settings internals. Browser/device acceptance is still pending; this remains version 0.4.0 before production.

The reader still prefers verified locally hosted verse MP3s when they are included, and otherwise uses their provider recording. Deployment may deliberately choose a provider-only or separately hosted library. These packaging choices do not change verse text, word timestamps or reading controls. Developer-only historical chapter data is archived separately; the current reader does not load it.

## Keeping a verse when changing reading modes

Switching from Chapter mode to Page mode keeps the selected verse on its containing page. In Page mode, selecting a verse number makes that verse the destination when returning to Chapter mode. Without a selection, the mode switch uses the current playback verse or the page start. Changing modes does not start audio automatically. On mobile, reading mode remains in Settings; desktop keeps it in the footer.

## Continue at your reading position

Home's Continue reading button restores the last reading mode and verse. Verse selection and playback progress are saved at verse boundaries. When audio is paused, manually scrolling and pausing briefly saves the first visible verse. Automatic scrolling does not overwrite your position. On Page mode, an explicitly selected verse takes priority until you close its tools.

The separate Open page reader link on Home starts at page 1. If an older installation only saved a Surah, Continue opens that Surah. Invalid saved positions are ignored. If your browser blocks storage, progress is retained during navigation in the current session; it may be lost when the browser reloads or closes. Continuing never starts audio automatically.

## Page display settings

Page mode remembers Arabic/translation display, the selected translation and your text-size level. These are separate from Chapter translation and font settings. On desktop, the reader may reduce the displayed size to fit the page while remembering your requested level; on mobile, text can scroll normally. Unsupported saved options return to the Page defaults. If browser storage is blocked, choices survive navigation within the current session but may be lost after a full reload.

## Quiet Page position restore

Switching to Page mode or resuming a saved Page position brings the verse into view without opening its action panel. Click a verse number whenever you want Play, Reflection or Copy controls. Closing those controls does not erase the restored reading position.

## Loading and reflection recovery

If the Home chapter list cannot load, use Retry. Loading and recovery messages follow your interface language.

In Page mode, enabled reflections load only where content is published. Missing or blank reflections display nothing. If part of the available content fails to load, the Quran text and successful reflections remain visible; use the Reflections Retry control to retry the failed part. There is no substitute language or invented commentary. You can keep reading or turn reflections off while a request is unavailable.

## Reader controls and larger text

Verse controls have larger minimum touch areas. Desktop dropdowns return keyboard focus to their opener when closed with Escape. Play remains centered in the footer; on phones, Scroll to top is at the left end and Volume at the right. Page display choices can reflow within their own space when UI text is enlarged, and verse tools stay above the footer. Reading-mode selection remains in mobile Settings; unavailable Tafsir stays disabled.

The browser icon is a simplified white open book on Forest green, designed for small tab sizes. Reload the page if your browser still shows the previous icon.

The hero caption follows your UI language. In Arabic, its explanation appears on the right and illustration on the left; on phones it keeps a single-column layout.

## Current beta acceptance

Version 0.4.0 remains a pre-production beta while manual device/listening checks, content approvals and deployment acceptance are completed. Tafsir remains disabled; the separately supplied Tafsir previews are not installed in the reader. This acceptance work does not change reading controls or audio behavior.

## Retry playback and recover a link

If recitation is unavailable, the reader names the verse and offers Retry in either reading mode. Retry keeps the failed verse and chosen reciter, including single-verse playback. Technical diagnostics remain in the development console. An unknown link offers a localized link back to the Surah index.

Surah search accepts Arabic-Indic digits such as ٢ and Arabic names with or without vowel marks. This affects searching only; displayed names and verse text retain their original spelling.

## Comparing translations and copy feedback

When two translations are visible, choosing the second as primary swaps their order and keeps both visible. Selecting a third edition keeps the existing secondary. Turn comparison off explicitly with its checkbox or the secondary None choice. Readable edition names distinguish Finnish experimental and Finnish Legacy beside the compared texts. Copy translation copies only the text, in the displayed order.

Copy success is announced politely without moving keyboard focus or changing the button's action name. Failure retains the existing visible recovery message. The volume popup closes when you Tab away; it leaves focus where you moved it. Escape while inside closes it and returns focus to Volume. It does not trap focus.
