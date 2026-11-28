import {getPreference,setPreference} from '../utils/preferences';
import { useEffect } from 'react';
import type { RefObject } from 'react';
export const VOLUME_EVENT = 'reader-volume-change';
export function readVolume() {
  const saved = getPreference('audioVolume');
  const value = saved === null || !saved.trim() ? 1 : Number(saved);
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1;
}
export function readPreviousVolume() {
  const value = Number(getPreference('audioPreviousVolume') ?? 1);
  return Number.isFinite(value) && value > 0 && value <= 1 ? value : 1;
}
export function setVolume(value: number) {
  const volume = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1;
  if (volume > 0) setPreference('audioPreviousVolume', String(volume));
  setPreference('audioVolume', String(volume));
  window.dispatchEvent(new Event(VOLUME_EVENT));
}
export function useAudioVolume(ref: RefObject<HTMLAudioElement | null>) {
  useEffect(() => {
    const apply = () => {
      if (ref.current) {
        ref.current.volume = readVolume();
        ref.current.muted = readVolume() === 0;
      }
    };
    apply();
    window.addEventListener(VOLUME_EVENT, apply);
    return () => window.removeEventListener(VOLUME_EVENT, apply);
  }, [ref]);
}
