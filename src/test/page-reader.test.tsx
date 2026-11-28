import {readFileSync} from 'node:fs';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '../i18n';
import PageReader from '../pages/PageReader';
import chapters from '../../public/data/chapters.json';
import v1 from '../../public/data/verses/1.json';
import v112 from '../../public/data/verses/112.json';
import v113 from '../../public/data/verses/113.json';
import v114 from '../../public/data/verses/114.json';
const data: Record<string, unknown> = {
  '/data/chapters.json': chapters,
  '/data/verses/1.json': v1,
  '/data/verses/112.json': v112,
  '/data/verses/113.json': v113,
  '/data/verses/114.json': v114,
};
function open(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/page/:number" element={<PageReader />} />
      </Routes>
    </MemoryRouter>,
  );
}
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Page reader desktop interactions', () => {
  it('loads a selected translation and recovers when another translation is incomplete', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (path: string) => ({
        ok: path in data || path.includes('/translations/'),
        json: async () =>
          path.includes('/translations/fi/')
            ? v1.map((verse) => ({
                number: verse.number,
                text: 'Finnish ' + verse.number,
              }))
            : path.includes('/translations/fi-legacy/')
              ? [{ number: 1, text: 'Incomplete' }]
              : data[path],
      })),
    );
    const { container } = open('/page/1');
    await waitFor(() =>
      expect(container.querySelectorAll('[data-verse]')).toHaveLength(7),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Käännös' }));
    await screen.findByText('Finnish 1');
    fireEvent.change(screen.getByLabelText('Käännös'), {
      target: { value: 'fi-legacy' },
    });
    expect(await screen.findByRole('alert')).not.toBeNull();
    fireEvent.change(screen.getByLabelText('Käännös'), {
      target: { value: 'en' },
    });
    await waitFor(() =>
      expect(container.querySelector('.mushaf-verses')?.textContent).toContain(
        v1[0].translation,
      ),
    );
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('fits enlarged desktop text and ignores an observer delivery after unmount', async () => {
    let resize!: () => void;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        return (
          Number(
            this.closest('.mushaf-paper')
              ?.getAttribute('style')
              ?.match(/--page-scale:\s*([\d.]+)/)?.[1] || 1,
          ) * 100
        );
      },
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async (path: string) => ({
        ok: path in data,
        json: async () => data[path],
      })),
    );
    const { container, unmount } = open('/page/1');
    await waitFor(() =>
      expect(container.querySelectorAll('[data-verse]')).toHaveLength(7),
    );
    (container.querySelector('.mushaf-paper') as HTMLElement).style.padding =
      '0px';
    fireEvent.click(screen.getByRole('button', { name: 'Suurempi teksti' }));
    const scale = (
      container.querySelector('.mushaf-paper') as HTMLElement
    ).style.getPropertyValue('--page-scale');
    expect(Number(scale)).toBeLessThan(1.001);
    unmount();
    expect(() => resize()).not.toThrow();
  });
  it('changes between Arabic and translation and commits a page jump on blur', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (path: string) => ({
        ok: path in data,
        json: async () => data[path],
      })),
    );
    const { container } = open('/page/1');
    await waitFor(() =>
      expect(container.querySelectorAll('[data-verse]')).toHaveLength(7),
    );
    fireEvent.change(screen.getByLabelText('Käännös'), {
      target: { value: 'en' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Käännös' }));
    await waitFor(() =>
      expect(container.querySelector('.mushaf-verses')?.textContent).toContain(
        v1[0].translation,
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Arabia' }));
    await waitFor(() =>
      expect(container.querySelector('.mushaf-verses')?.textContent).toContain(
        v1[0].arabic.split(' ')[0],
      ),
    );
    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '604' } });
    fireEvent.blur(input);
    await waitFor(() =>
      expect(container.querySelector('[data-verse="114:6"]')).not.toBeNull(),
    );
    fireEvent.click(container.querySelector('.page-reader-settings summary')!);
    fireEvent.change(
      container.querySelector(
        '.page-reader-settings select[aria-label="Suuret"]',
      )!,
      { target: { value: '1' } },
    );
    await waitFor(() =>
      expect((screen.getByRole('spinbutton') as HTMLInputElement).value).toBe(
        '1',
      ),
    );
  });
  it('reports a missing canonical verse instead of displaying an incomplete page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (path: string) => ({
        ok: true,
        json: async () => (path.includes('/verses/') ? [] : chapters),
      })),
    );
    open('/page/585');
    expect(await screen.findByRole('alert')).not.toBeNull();
  });
  it('renders all three chapters of page 604 and disables next-page controls', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (path: string) => ({
        ok: path in data,
        json: async () => data[path],
      })),
    );
    const { container } = open('/page/604');
    await waitFor(() =>
      expect(container.querySelectorAll('[data-verse]').length).toBe(15),
    );
    expect(container.querySelector('[data-verse="112:1"]')).toBeTruthy();
    expect(container.querySelector('[data-verse="114:6"]')).toBeTruthy();
    expect(
      container.querySelector('.page-reader-bottom .reading-mode-switch'),
    ).toBeTruthy();
    expect(
      container.querySelector('.page-reader-navigation .reading-mode-switch'),
    ).toBeNull();
    expect(
      container.querySelector('.page-reader-bottom .page-reader-settings'),
    ).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: 'Seuraava sivu',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    fireEvent.change(container.querySelector('.page-surah-select')!, {
      target: { value: '1' },
    });
    await waitFor(() =>
      expect(container.querySelector('[data-verse="1:1"]')).toBeTruthy(),
    );
    expect((screen.getByRole('spinbutton') as HTMLInputElement).value).toBe(
      '1',
    );
  });
  it('shows page one, submits a page jump, and switches to English translation', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (path: string) => ({
        ok: path in data,
        json: async () => data[path],
      })),
    );
    const { container } = open('/page/1');
    await waitFor(() =>
      expect(container.querySelectorAll('[data-verse]').length).toBe(7),
    );
    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '604' } });
    fireEvent.submit(input.closest('form')!);
    await waitFor(() =>
      expect(container.querySelector('[data-verse="114:6"]')).toBeTruthy(),
    );
    fireEvent.change(screen.getByLabelText('Käännös'), {
      target: { value: 'en' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Käännös' }));
    await waitFor(() =>
      expect(container.querySelector('.mushaf-verses')?.textContent).toContain(
        v112[0].translation,
      ),
    );
  });
  it('recovers from a failed load through Retry', async () => {
    let fails = true;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (path: string) => ({
        ok: path === '/data/verses/2.json' ? !fails : true,
        json: async () =>
          path === '/data/verses/2.json'
            ? JSON.parse(readFileSync('public/data/verses/2.json','utf8'))
            : chapters,
      })),
    );
    open('/page/2');
    await screen.findByRole('alert');
    fails = false;
    fireEvent.click(screen.getByRole('button', { name: 'Yritä uudelleen' }));
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });
});
