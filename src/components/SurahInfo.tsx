import {renderInfoText} from '../utils/renderInfoText';
import {useResettableState} from '../hooks/useResettableState';
import { useJsonResource } from '../hooks/useJsonResource';
import { useTranslation } from 'react-i18next';

interface SurahInfoData {
  id: number;
  title?: string;
  shortText?: string;
  text: string;
  source?: string;
}

export default function SurahInfo({ chapterId }: { chapterId: number }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const cacheKey = `${lang}/${chapterId}`;
  const [open, setOpen] = useResettableState(cacheKey,false);
  const path =
    lang === 'fi'
      ? '/data/surah-info-fi/' + chapterId + '.json'
      : '/data/surah-info/' + chapterId + '.json';
  const { data: info, loading } = useJsonResource<SurahInfoData>(path);
  const loaded = !loading;

  if (!loaded || (!info?.text && !info?.shortText)) return null;

  const fullText = info.text || info.shortText!;
  const previewText =
    new DOMParser().parseFromString(info.shortText || fullText, 'text/html')
      .body.textContent || '';
  const preview =
    previewText.slice(0, 200).trimEnd() + (previewText.length > 200 ? '…' : '');

  return (
    <div className="surah-info">
      <button
        className="surah-info-toggle"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="surah-info-body"
      >
        <span className="surah-info-icon">ℹ</span>
        <span>
          {open && info.title ? info.title : t('chapter.about_surah')}
        </span>
        <span className="surah-info-chevron">{open ? '▲' : '▼'}</span>
      </button>
      {open ? (
        <div id="surah-info-body" className="surah-info-body">
          {info.title && <p className="surah-info-heading">{info.title}</p>}
          <div className="surah-info-text">{renderInfoText(fullText)}</div>
          {info.source && <p className="surah-info-source">{info.source}</p>}
        </div>
      ) : (
        <p className="surah-info-preview">{preview}</p>
      )}
    </div>
  );
}
