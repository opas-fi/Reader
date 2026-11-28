import { useEffect } from 'react';
import {useResettableState} from '../hooks/useResettableState';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ReaderFooter } from './ReaderLayout';
import {scrollChapterToTop} from '../utils/readingScroll';
import VolumeControl from './VolumeControl';
import ReadingModeSwitch from './ReadingModeSwitch';
import './ReadingModeSwitch.css';
import './MiniPlayer.css';

interface Props {
  chapterId: number;
  ready?: boolean;
  onPlaybackError?: () => void;
  selectedVerse: number;
  activeVerseKey: string | null;
  chapterName: string;
  chapterArabic?: string;
  audioUrl: string;
  reciterName: string;
  prevId: number | null;
  nextId: number | null;
  firstVisibleVerseKey: string | null;
  onSeekToVerse: (verseKey: string) => void;
  onToggle?:()=>void;
  playing?:boolean;
  busy?:boolean;
}

/**
 * Always-visible bottom audio bar (quranexplorer-style footer player).
 * Shows when the main audio player is scrolled out of view.
 * Controls: ⏮Start | ◀Prev | ⏸/▶ | ▶Next | A | ↑
 */
export default function MiniPlayer({
  ready = true,
  onPlaybackError,
  activeVerseKey,
  selectedVerse,
  chapterId,
  chapterName,
  chapterArabic,
  audioUrl,
  prevId,
  nextId,
  onSeekToVerse,
  onToggle,
  playing:controlledPlaying,
  busy=false,
}: Omit<Props, 'reciterName'> & { reciterName?: string }) {
  const { t } = useTranslation();
  const [playing, setPlaying] = useResettableState(audioUrl,()=>{const audio=document.querySelector('audio');return audio?!audio.paused:false;});
  const showPlaying=controlledPlaying??playing;
  const [progress, setProgress] = useResettableState(audioUrl,0);

  // No IntersectionObserver needed — bottom bar always shows on chapter pages

  useEffect(() => {
    const audio = document.querySelector('audio') as HTMLAudioElement | null;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
    };
    const onTime = () => {
      if (audio.duration) setProgress(audio.currentTime / audio.duration);
    };
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTime);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTime);
    };
  }, [audioUrl,setPlaying,setProgress]);

  const togglePlay = () => {
    if(onToggle){onToggle();return;}
    const a = document.querySelector('audio') as HTMLAudioElement;
    if (!a) return;
    if (playing) a.pause();
    else {
      const activeVerse = Number(activeVerseKey?.split(':')[1]);
      if (a.dataset.basmala === 'true')
        void a.play().catch(() => onPlaybackError?.());
      else if (a.currentTime === 0 || selectedVerse !== activeVerse)
        onSeekToVerse(`${chapterId}:${selectedVerse}`);
      else void a.play().catch(() => onPlaybackError?.());
    }
  };
  const playFromStart = () => {
    onSeekToVerse(`${chapterId}:1`);
  };

  return (
    <ReaderFooter
      className="bottom-player"
      role="complementary"
      aria-label={t('audio.mini_player')}
    >
      <div className="bp-progress">
        <div
          className="bp-progress-fill"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <div className="bp-inner">
        {/* Chapter info — Arabic name + simple name only */}
        <div className="bp-info">
          {chapterArabic && (
            <span className="bp-arabic" lang="ar" dir="rtl">
              {chapterArabic}
            </span>
          )}
          <span className="bp-name">{chapterName}</span>
        </div>

        {/* Controls */}
        <div className="bp-controls">
          <button
            className="bp-btn bp-btn-sm"
            onClick={playFromStart}
            title={t('audio.play_from_start')}
            aria-label={t('audio.play_from_start')}
          >
            ⏮
          </button>
          {prevId ? (
            <Link
              to={`/chapter/${prevId}`}
              className="bp-btn bp-btn-sm"
              title={t('audio.previous_surah')}
              aria-label={t('audio.previous_surah')}
            >
              ◀
            </Link>
          ) : (
            <span aria-hidden="true" className="bp-btn bp-btn-sm bp-disabled">◀</span>
          )}
          <button
            className={`bp-btn bp-btn-main${showPlaying ? ' playing' : ''}`}
            onClick={togglePlay}
            disabled={!audioUrl || !ready}
            aria-label={showPlaying ? t('chapter.pause') : t('chapter.listen')}
          >
            {busy?'…':showPlaying ? '⏸' : '▶'}
          </button>
          {nextId ? (
            <Link
              to={`/chapter/${nextId}`}
              className="bp-btn bp-btn-sm"
              title={t('audio.next_surah')}
              aria-label={t('audio.next_surah')}
            >
              ▶
            </Link>
          ) : (
            <span className="bp-btn bp-btn-sm bp-disabled">▶</span>
          )}
        </div>

        <div className="desktop-reading-mode">
          <ReadingModeSwitch
            mode="chapter"
            surah={chapterId}
            verse={selectedVerse}
          />
        </div>
        <div className="bp-volume">
          <VolumeControl />
        </div>
        {/* Right side: scroll to top */}
        <button
          className="bp-btn bp-btn-sm bp-top"
          onClick={scrollChapterToTop}
          title={t('audio.scroll_to_controls')}
          aria-label={t('audio.scroll_to_controls')}
        >
          ↑
        </button>
      </div>
    </ReaderFooter>
  );
}

