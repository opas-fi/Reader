import {getPreference} from './preferences';
export interface BgPreset {
  id: string;
  bg: string;
  surface: string;
}

export const BG_PRESETS: BgPreset[] = [
  { id: 'default', bg: '', surface: '' },
  { id: 'parchment', bg: '#f5f0e8', surface: '#faf7f2' },
  { id: 'sage', bg: '#f0f5f0', surface: '#f8fbf8' },
  { id: 'sepia', bg: '#f4e8d0', surface: '#fdf5e6' },
];

/**
 * Apply a background color preset.
 * In dark mode, presets are not applied (dark mode controls all colors).
 */
export function applyBgPreset(id: string, isDark: boolean) {
  const html = document.documentElement;
  if (!isDark && id !== 'default') {
    html.setAttribute('data-bg', id);
  } else {
    html.removeAttribute('data-bg');
  }
}

export function loadBgPreset(isDark: boolean): string {
  const saved = getPreference('bgPreset');
  const id = BG_PRESETS.find(preset=>preset.id===saved)?.id??'default';
  applyBgPreset(id, isDark);
  return id;
}
