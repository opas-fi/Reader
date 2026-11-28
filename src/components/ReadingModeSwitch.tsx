import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { pageForVerse } from '../utils/pageNavigation';
import './ReadingModeSwitch.css';
export default function ReadingModeSwitch({
  mode,
  surah,
  verse,
}: {
  mode: 'chapter' | 'page';
  surah: number;
  verse: number;
}) {
  const { t } = useTranslation();
  return (
    <nav
      className="reading-mode-switch"
      aria-label={t('page_reader.reading_mode')}
    >
      <Link
        aria-current={mode === 'chapter' ? 'page' : undefined}
        to={`/chapter/${surah}?verse=${verse}`}
      >
        {t('page_reader.chapter_mode')}
      </Link>
      <Link
        aria-current={mode === 'page' ? 'page' : undefined}
        to={`/page/${pageForVerse({ surah, verse })}?verse=${surah}:${verse}`}
      >
        {t('page_reader.title')}
      </Link>
    </nav>
  );
}
