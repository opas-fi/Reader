import { afterEach, expect, it } from 'vitest';
import { loadActiveTranslations } from '../utils/translationPreferences';
afterEach(() => localStorage.clear());
it.each([
  'null',
  '{}',
  '[]',
  'false',
  '"en"',
  'broken-json',
  '[null,3,"unknown"]',
  '["sv"]',
])('recovers invalid stored translation choices: %s', (saved) => {
  localStorage.setItem('activeTranslations', saved);
  expect(loadActiveTranslations()).toEqual(['fi']);
});
it('handles missing preferences', () => {
  localStorage.removeItem('activeTranslations');
  expect(loadActiveTranslations()).toEqual(['fi']);
});
it('preserves supported choices without duplicates or excess columns', () => {
  localStorage.setItem(
    'activeTranslations',
    '["en","en","unknown","fi",null,"sv"]',
  );
  expect(loadActiveTranslations()).toEqual(['en', 'fi']);
});

it('retains a supported secondary when Swedish was the stored primary',()=>{localStorage.setItem('activeTranslations','["sv","en"]');expect(loadActiveTranslations()).toEqual(['en']);});
