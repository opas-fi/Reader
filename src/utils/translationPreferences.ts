import {getPreference} from './preferences';
import { TRANSLATION_LANGUAGES } from '../types';
/** Stored preferences may come from older versions or manual storage edits. */
export function loadActiveTranslations(): string[] {
  try {
    const saved: unknown = JSON.parse(
      getPreference('activeTranslations') ?? 'null',
    );
    if (Array.isArray(saved)) {
      const known = new Set(TRANSLATION_LANGUAGES.map((item) => item.code));
      const active = [
        ...new Set(
          saved.filter(
            (item): item is string =>
              typeof item === 'string' && known.has(item),
          ),
        ),
      ].slice(0, 2);
      if (active.length) return active;
    }
  } catch {
    /* Recover invalid JSON with the default translation. */
  }
  return ['fi'];
}
