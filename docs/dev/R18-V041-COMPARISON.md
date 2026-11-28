# R18 comparison with V0.41

Compared 20 November 2026 against `D:/Holy-Reader/zip/V01/V0.41/quran-reader`. Archive files were only read.

- MiniPlayer.css is identical in both versions: the base footer is fixed at bottom/left/right zero.
- R18 added a higher-specificity mobile/tablet override changing that footer to relative positioning inside the Chapter flex frame. This is a layout change independent of palette tokens.
- index.css differences concern Surah information typography, not viewport positioning.
- The palette stylesheet only supplies colours and picker styling; no viewport/reader positioning rules.

Follow-up restores fixed positioning for the Chapter footer through 1024px. The bounded content pane reserves player height plus its 3px progress track and safe-area inset, so final lines remain above the fixed player. Desktop footer keeps its existing fixed positioning. Page mode keeps its existing grid frame.

Regression: Chapter footer must compute to fixed after each phone/tablet resize, including 414×846 → 846×414 → 414×846. Existing header/footer bounds, content bounds, end-of-content reachability, document scroll and horizontal overflow checks remain. Production build passes. Actual Firefox acceptance and amended browser suite remain pending. No audio/timing changes.

Compared file hashes:

V0.41 src/index.css: afa7b51abba3fd33fb46f94bb3c0c215c0e10173f238a1f25fbb366922c8079b

Current src/index.css: 063893fd70c7b87223e70abbfe9a8e06e162a290f4b4618c8b27300f753264ea

V0.41 src/components/MiniPlayer.css: ca75c6af3806d22fdbcf1ff494133547964ff70d9fd5f50fac607e200eeb5018

Current src/components/MiniPlayer.css: ca75c6af3806d22fdbcf1ff494133547964ff70d9fd5f50fac607e200eeb5018

V0.41 src/components/ReaderLayout.css: e9d7fec23b59291af8a5a9cddca902e6a406fcbf28ec7fa5390037a3d00eabce

Current src/components/ReaderLayout.css: 722ced1106a4c2753c49a9ca98d3926384b346aab4d9253959a450565e40797f

V0.41 src/reader-header.css: dff612c4ada7ce54c88028586893bb8daa7186fb39dbde2bcf5360a7133bd37a

Current src/reader-header.css: 29c42bcb29472ae80b1d2fb9bac380275675fca1d6e8ada240c4dfc75b287bd8
