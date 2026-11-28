import { afterEach, expect, it, vi } from 'vitest';
afterEach(() => {
  localStorage.clear();
  vi.resetModules();
});
it.each([
  ['ar', 'rtl'],
  ['xx', 'ltr'],
  [null, 'ltr'],
])(
  'restores saved language %s with a safe direction',
  async (language, direction) => {
    vi.resetModules();
    if (language) localStorage.setItem('lang', language);
    else localStorage.removeItem('lang');
    const { default: i18n, setLanguage } = await import('../i18n');
    expect(document.documentElement.dir).toBe(direction);
    expect(i18n.language).toBe(language === 'ar' ? 'ar' : 'fi');
    setLanguage('unsupported-language');
    expect(document.documentElement.dir).toBe('ltr');
    expect(localStorage.getItem('lang')).toBe('fi');
  },
);
