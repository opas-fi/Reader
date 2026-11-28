import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import PageReader from '../pages/PageReader';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

it('follows a spoken word within the mobile Page-mode reading viewport', async () => {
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
      if(path==='/ayah-audio-manifest.json')return new Response('{}');
      try {
        return new Response(readFileSync('public' + path, 'utf8'));
      } catch {
        return new Response('', { status: 404 });
      }
    }),
  );
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const active = this.classList.contains('word-active');
      return {
        top: active ? 700 : 60,
        bottom: active ? 730 : 650,
        left: 0,
        right: 100,
        width: 100,
        height: active ? 30 : 590,
        x: 0,
        y: 0,
        toJSON() {},
      };
    },
  );
  const { container } = render(
    <MemoryRouter initialEntries={['/page/1']}>
      <Routes>
        <Route path="/page/:number" element={<PageReader />} />
      </Routes>
    </MemoryRouter>,
  );
  await waitFor(() =>
    expect(container.querySelectorAll('[data-verse]')).toHaveLength(7),
  );
  const audio = container.querySelector('audio')!;
  const button = container.querySelector('.page-play-button')!;
  fireEvent.click(button);
  await waitFor(() => expect(audio.getAttribute('src')).toBeTruthy());
  fireEvent.loadedMetadata(audio);
  await waitFor(() => expect(button.textContent).toBe('Ⅱ'));
  audio.currentTime = 0.2;
  fireEvent.timeUpdate(audio);
  await waitFor(() =>
    expect(container.querySelector('.word-active')).not.toBeNull(),
  );
  expect(container.querySelector('.mushaf-paper')!.scrollTop).toBe(96);
});
