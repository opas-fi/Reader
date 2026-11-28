import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import BackgroundPicker from '../components/BackgroundPicker';
import TranslationPicker from '../components/TranslationPicker';
import LanguageSwitcher from '../components/LanguageSwitcher';
import SurahInfo from '../components/SurahInfo';
import {renderInfoText} from '../utils/renderInfoText';
import { TRANSLATION_LANGUAGES } from '../types';
import { applyBgPreset, loadBgPreset } from '../utils/bgColor';
import { setLanguage } from '../i18n';
beforeEach(() => {
  localStorage.clear();
  setLanguage('en');
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Translation choices', () => {
  it('keeps a distinct secondary when changing primary and handles a single available language', () => {
    const change = vi.fn();
    const { container, rerender } = render(
      <TranslationPicker
        languages={TRANSLATION_LANGUAGES}
        active={['fi', 'en']}
        onChange={change}
      />,
    );
    fireEvent.change(container.querySelector('[data-translation="primary"]')!, {
      target: { value: 'fi-legacy' },
    });
    expect(change).toHaveBeenLastCalledWith(['fi-legacy', 'en']);
    rerender(
      <TranslationPicker
        languages={[TRANSLATION_LANGUAGES[0]]}
        active={['fi']}
        onChange={change}
      />,
    );
    fireEvent.click(screen.getByRole('checkbox'));
    expect(change).toHaveBeenLastCalledWith(['fi']);
  });
  it('removes duplicate primary/secondary and supports turning the secondary off', () => {
    const change = vi.fn();
    const { container, rerender } = render(
      <TranslationPicker
        languages={TRANSLATION_LANGUAGES}
        active={['fi', 'en']}
        onChange={change}
      />,
    );
    fireEvent.change(
      container.querySelector('select[data-translation="primary"]')!,
      { target: { value: 'en' } },
    );
    expect(change).toHaveBeenLastCalledWith(['en', 'fi']);
    fireEvent.change(
      container.querySelector('select[data-translation="secondary"]')!,
      { target: { value: '' } },
    );
    expect(change).toHaveBeenLastCalledWith(['fi']);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(change).toHaveBeenLastCalledWith(['fi']);
    rerender(
      <TranslationPicker
        compact
        languages={TRANSLATION_LANGUAGES}
        active={[]}
        onChange={change}
      />,
    );
    fireEvent.click(screen.getByRole('checkbox'));
    expect(change).toHaveBeenLastCalledWith(['fi', 'fi-legacy']);
  });
});
describe('Theme and language controls', () => {
  it('persists backgrounds and avoids overriding dark mode', () => {
    applyBgPreset('sepia', false);
    expect(document.documentElement.getAttribute('data-bg')).toBe('sepia');
    applyBgPreset('default', false);
    expect(document.documentElement.hasAttribute('data-bg')).toBe(false);
    localStorage.setItem('bgPreset', 'sage');
    expect(loadBgPreset(false)).toBe('sage');
    expect(document.documentElement.getAttribute('data-bg')).toBe('sage');
    loadBgPreset(true);
    expect(document.documentElement.hasAttribute('data-bg')).toBe(false);
    const change = vi.fn();
    render(<BackgroundPicker value="sage" isDark onChange={change} />);
    fireEvent.click(screen.getByRole('button', { name: /Sepia/ }));
    expect(change).toHaveBeenCalledWith('sepia');
    expect(
      screen.getByText('Your choice will apply in light mode.'),
    ).toBeTruthy();
  });
  it('switches languages with persistent direction', () => {
    render(<LanguageSwitcher />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'ar' } });
    expect(document.documentElement.dir).toBe('rtl');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'en' } });
    expect(document.documentElement.dir).toBe('ltr');
  });
});
describe('Surah info content and failures', () => {
  it('handles an HTML-only preview with no readable text', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ id: 98, text: '<br>', shortText: '<br>' }),
      })),
    );
    const { container } = render(<SurahInfo chapterId={98} />);
    await waitFor(() =>
      expect(container.querySelector('.surah-info')).not.toBeNull(),
    );
    expect(container.querySelector('script')).toBeNull();
  });
  it('uses a clean preview and toggles expanded formatting', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          id: 42,
          title: 'Title',
          source: 'Source',
          text: '<h2>Name</h2><p>About this Surah.</p>',
        }),
      })),
    );
    render(<SurahInfo chapterId={42} />);
    await screen.findByText('NameAbout this Surah.');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('heading', { name: 'Name' })).toBeTruthy();
    expect(screen.getByText('Source')).toBeTruthy();
    fireEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('heading')).toBeNull();
  });
  it('falls back to short text and truncates a long preview', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ id: 43, shortText: 'A'.repeat(300) }),
      })),
    );
    render(<SurahInfo chapterId={43} />);
    await screen.findByText('A'.repeat(200) + '…');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('A'.repeat(300))).toBeTruthy();
  });
  it.each([false, true])(
    'hides unavailable info (network=%s)',
    async (network) => {
      const fetcher = vi.fn(async () => {
        if (network) throw Error();
        return { ok: false };
      });
      vi.stubGlobal('fetch', fetcher);
      const { container } = render(<SurahInfo chapterId={network ? 44 : 45} />);
      await act(async () => {});
      expect(container.textContent).toBe('');
    },
  );
  it('unwraps unsupported tags and drops comments and active elements', () => {
    const { container } = render(
      <div>
        {renderInfoText(
          '<div><!--hidden--><em>text</em><iframe>unsafe</iframe><style>bad</style></div>',
        )}
      </div>,
    );
    expect(container.textContent).toBe('text');
    expect(container.querySelector('em')).toBeTruthy();
  });
});
