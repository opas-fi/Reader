import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  readVolume,
  readPreviousVolume,
  setVolume,
  VOLUME_EVENT,
} from '../hooks/useAudioVolume';
import './VolumeControl.css';
export default function VolumeControl() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [volume, update] = useState(readVolume);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const sync = () => update(readVolume());
    window.addEventListener(VOLUME_EVENT, sync);
    return () => window.removeEventListener(VOLUME_EVENT, sync);
  }, []);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);
  return (
    <div className="volume-control" ref={root}
      onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}
      onKeyDown={event=>{
        if(open&&event.key==='Escape'){
          event.preventDefault();event.stopPropagation();setOpen(false);
          root.current?.querySelector<HTMLButtonElement>('.volume-trigger')?.focus();
        }
      }}>
      <button
        className="volume-trigger"
        type="button"
        aria-label={t('audio.volume')}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M11 4 6 8H2v8h4l5 4V4Z" />
          {volume === 0 ? (
            <path d="m16 8 6 8m0-8-6 8" />
          ) : (
            <>
              <path d="M15 8a6 6 0 0 1 0 8M18 4a11 11 0 0 1 0 16" />
            </>
          )}
        </svg>
      </button>
      {open && (
        <div
          className="volume-panel"
          id={id}
          role="group"
          aria-label={t('audio.volume')}
        >
          <label htmlFor={id + '-range'}>
            {t('audio.volume')} <output>{Math.round(volume * 100)}%</output>
          </label>
          <input
            id={id + '-range'}
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(volume * 100)}
            onChange={(event) => setVolume(Number(event.target.value) / 100)}
          />
          <button
            type="button"
            onClick={() => {
              setVolume(volume === 0 ? readPreviousVolume() : 0);
            }}
          >
            {t(volume === 0 ? 'audio.unmute' : 'audio.mute')}
          </button>
        </div>
      )}
    </div>
  );
}
