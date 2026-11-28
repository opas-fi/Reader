import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
export default function CopyButton({
  text,
  label,
  className,
}: {
  text: string;
  label: string;
  className: string;
}) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  const request = useRef(0);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  const copy = async () => {
    const token = ++request.current;
    clearTimeout(timer.current);
    setStatus('idle');
    try {
      await navigator.clipboard.writeText(text);
      if (mounted.current && token === request.current) setStatus('copied');
    } catch {
      if (mounted.current && token === request.current) setStatus('error');
    }
    if (mounted.current && token === request.current)
      timer.current = setTimeout(() => setStatus('idle'), 2000);
  };
  return (
    <>
      <button
        type="button"
        className={`copy-inline-btn ${className}${status === 'copied' ? ' copied' : ''}`}
        aria-label={label}
        title={status === 'error' ? t('a11y.copy_failed') : label}
        onClick={() => {
          void copy();
        }}
      >
        {status === 'copied' ? '✓' : status === 'error' ? '!' : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="8" y="8" width="12" height="13" rx="2" />
            <path d="M15 8V3H3v13h5" />
          </svg>
        )}
      </button>
      <span className={status === 'error' ? 'copy-feedback' : 'sr-only copy-status'}
        aria-live="polite" aria-atomic="true" role={status === 'idle' ? undefined : 'status'}>
        {status === 'copied' ? t('a11y.copy_succeeded') : status === 'error' ? t('a11y.copy_failed') : ''}
      </span>
    </>
  );
}
