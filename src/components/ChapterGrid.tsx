import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Chapter } from '../types';

interface Props {
  chapters: Chapter[];
}

export default function ChapterGrid({ chapters }: Props) {
  const { t } = useTranslation();

  return (
    <ul className="chapter-grid" role="list">
      {chapters.map((ch) => (
        <li key={ch.id}>
          <Link to={`/chapter/${ch.id}`} className="chapter-card">
            <span className="chapter-number">{ch.id}</span>
            <div className="chapter-names">
              <span className="chapter-arabic" lang="ar" dir="rtl">{ch.nameArabic}</span>
              <span className="chapter-transliterated">{ch.nameSimple}</span>
              <span className="chapter-translated">{ch.translatedName}</span>
            </div>
            <div className="chapter-meta">
              <span>{t(`chapter.${ch.revelationPlace}`)}</span>
              <span>
                {ch.versesCount} {t('chapter.verses')}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
