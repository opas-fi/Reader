import ReaderIcon from './ReaderIcon';
import './SettingsPopover.css';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
export default function SettingsPopover({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (ref.current?.open && !ref.current.contains(event.target as Node))
        ref.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && ref.current?.open) {
        ref.current.open = false;
        ref.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  return (
    <details className="page-reader-settings" ref={ref}>
      <summary aria-label={t('settings.label')}>
        <ReaderIcon name="settings" />
        <span className="settings-summary-text">{t('settings.label')}</span>
      </summary>
      <div className="page-reader-settings-panel">{children}</div>
    </details>
  );
}
