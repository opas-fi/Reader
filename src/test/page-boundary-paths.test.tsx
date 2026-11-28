import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import PageReader from '../pages/PageReader';
import { setLanguage } from '../i18n';
import { pageForVerse } from '../utils/pageNavigation';
import chapters from '../../public/data/chapters.json';
vi.mock('../components/PageAudio', () => ({
  default: ({
    onPosition,
  }: {
    onPosition: (value: { verse: string; word: number;words:number[] }) => void;
  }) => (
    <button onClick={() => onPosition({ verse: '60:13', word: 1,words:[1] })}>
      Publish audio position
    </button>
  ),
}));
beforeEach(() => {
  localStorage.clear();
  setLanguage('en');
  vi.stubGlobal('innerWidth', 375);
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
      try {
        return new Response(readFileSync('public' + path, 'utf8'));
      } catch {
        return new Response('', { status: 404 });
      }
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});
function open(page: number) {
  return render(
    <MemoryRouter initialEntries={['/page/' + page]}>
      <Routes>
        <Route path="/page/:number" element={<PageReader />} />
      </Routes>
    </MemoryRouter>,
  );
}
it('follows the corrected Alafasy 60:13 passage in mobile Page mode', async () => {
  const { container } = open(pageForVerse({ surah: 60, verse: 13 }));
  await waitFor(() =>
    expect(container.querySelector('[data-verse="60:13"]')).not.toBeNull(),
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const word = this.classList.contains('word-active');
      return {
        top: word ? 700 : 60,
        bottom: word ? 730 : 650,
        left: 0,
        right: 100,
        height: 40,
        width: 100,
        x: 0,
        y: 0,
        toJSON() {},
      };
    },
  );
  const paper = container.querySelector('.mushaf-paper')!;
  paper.scrollTop = 123;
  fireEvent.click(
    screen.getByRole('button', { name: 'Publish audio position' }),
  );
  expect(paper.scrollTop).toBe(219);
});
it('ignores a position for a verse that is not in the current reading paper',async()=>{const {container}=open(1);await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));const paper=container.querySelector('.mushaf-paper')!;paper.scrollTop=123;fireEvent.click(screen.getByRole('button',{name:'Publish audio position'}));expect(paper.scrollTop).toBe(123);});
it('redirects an invalid mobile page before its reading paper is mounted', async () => {
  const { container } = open(0);
  await waitFor(() =>
    expect(container.querySelector('[data-verse="1:1"]')).not.toBeNull(),
  );
  const input = screen.getByRole('spinbutton');
  fireEvent.change(input, { target: { value: '1.5' } });
  fireEvent.blur(input);
  expect(container.querySelector('[data-verse="1:1"]')).not.toBeNull();
  await act(async () => setLanguage('ar'));
  expect(
    container.querySelector('.page-surah-select option')?.textContent,
  ).toContain(chapters[0].nameArabic);
});
it('permits Arabic reading when optional embedded translation text is absent', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string) => {
      try {
        const raw = readFileSync('public' + path, 'utf8');
        if (!path.includes('/verses/')) return new Response(raw);
        const data: Record<string, unknown>[] = JSON.parse(raw);
        for (const verse of data) delete verse.translation;
        return new Response(JSON.stringify(data));
      } catch {
        return new Response('', { status: 404 });
      }
    }),
  );
  const { container } = open(604);
  await waitFor(() =>
    expect(container.querySelectorAll('[data-verse]')).toHaveLength(15),
  );
  expect(screen.queryByRole('alert')).toBeNull();
});
it('explains unavailable reflections when their HTTP request fails', async () => {
  const original = vi.mocked(fetch).getMockImplementation() as (
    path: string,
  ) => Promise<Response>;
  vi.mocked(fetch).mockImplementation((path: RequestInfo | URL) =>
    String(path).includes('/reflections/')
      ? Promise.resolve(new Response('', { status: 503 }))
      : original(String(path)),
  );
  const {container}=open(1);
  fireEvent.click(screen.getByRole('switch', { name: 'Show reflections' }));
  await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));
  expect(container.querySelector('.page-reflections')).toBeNull();
});
it('ignores a failed page request after the reader has been closed', async () => {
  let fail!: (reason: unknown) => void;
  const original = vi.mocked(fetch).getMockImplementation() as (
    path: string,
  ) => Promise<Response>;
  vi.mocked(fetch).mockImplementation((path: RequestInfo | URL) =>
    String(path) === '/data/verses/2.json'
      ? new Promise((_, reject) => {
          fail = reject;
        })
      : original(String(path)),
  );
  const { unmount } = open(2);
  await waitFor(() => expect(fail).toBeTypeOf('function'));
  unmount();
  await act(async () => fail(Error('closed')));
  expect(screen.queryByRole('alert')).toBeNull();
});
