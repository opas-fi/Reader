import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '../i18n';
import PageReader from '../pages/PageReader';
import { setLanguage } from '../i18n';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
function open(path: string, customWords = false) {
  setLanguage('en');
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string) => {
      if (customWords && path === '/data/words/109.json')
        return {
          ok: true,
          json: async () => ({ '109:1': [{ pos: 9, ar: 'METADATA_WORD' }] }),
        };
      try {
        return {
          ok: true,
          json: async () =>
            JSON.parse(readFileSync(resolve('public', path.slice(1)), 'utf8')),
        };
      } catch {
        return { ok: false };
      }
    }),
  );
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/page/:number" element={<PageReader />} />
      </Routes>
    </MemoryRouter>,
  );
}
describe('Page reader settings and loading', () => {
  it('shows reflections in the chosen language and supports text zoom', async () => {
    const { container } = open('/page/1');
    await waitFor(() =>
      expect(container.querySelectorAll('[data-verse]')).toHaveLength(7),
    );
    const panel = container.querySelector('.page-reader-settings-panel')!;
    fireEvent.click(screen.getByRole('switch', { name: 'Show reflections' }));
    fireEvent.change(
      screen.getByRole('combobox', { name: 'Reflection language' }),
      { target: { value: 'en' } },
    );
    await waitFor(() =>
      expect(container.querySelectorAll('.page-reflections p')).toHaveLength(7),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Larger text' }));
    fireEvent.click(screen.getByRole('button', { name: 'Smaller text' }));
    const juz = Array.from(panel.querySelectorAll('select')).find(
      (s) => s.options.length === 30,
    )!;
    fireEvent.change(juz, { target: { value: '30' } });
    await waitFor(() =>
      expect(container.querySelector('[data-verse="78:1"]')).toBeTruthy(),
    );
    await waitFor(() =>
      expect(container.querySelector('.page-reflections')).toBeNull(),
    );
  });
  it('clamps invalid routes to page one and navigates with arrows', async () => {
    const { container } = open('/page/0');
    await waitFor(() =>
      expect(container.querySelector('[data-verse="1:1"]')).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await waitFor(() =>
      expect(container.querySelector('[data-verse="2:1"]')).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    await waitFor(() =>
      expect(container.querySelector('[data-verse="1:1"]')).toBeTruthy(),
    );
  });
  it('preserves a non-default explicit word position rather than deriving it from array order', async () => {
    const { container } = open('/page/603', true);
    await screen.findByText('METADATA_WORD');
    expect(
      container
        .querySelector('[data-verse="109:1"] [data-word-position="9"]')
        ?.textContent?.trim(),
    ).toBe('METADATA_WORD');
    expect(
      container.querySelector('[data-verse="109:1"] [data-word-position="1"]'),
    ).toBeNull();
  });
});
