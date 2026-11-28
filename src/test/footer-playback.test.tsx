import { afterEach, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MiniPlayer from '../components/MiniPlayer';
import { setLanguage } from '../i18n';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('tracks media events, resumes the selected verse, and exposes footer actions', async () => {
  setLanguage('en');
  const seek = vi.fn(),
    error = vi.fn();
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const { container } = render(
    <MemoryRouter>
      <audio />
      <MiniPlayer
        chapterId={60}
        selectedVerse={12}
        activeVerseKey="60:12"
        chapterName="Al-Mumtahanah"
        audioUrl="/test.mp3"
        prevId={59}
        nextId={61}
        firstVisibleVerseKey="60:11"
        onSeekToVerse={seek}
        onPlaybackError={error}
      />
    </MemoryRouter>,
  );
  expect(container.querySelector('.reading-mode-switch a:last-child')!.getAttribute('href')).toBe('/page/551?verse=60:12');
  const audio = container.querySelector('audio')!;
  const play = vi.spyOn(audio, 'play').mockRejectedValue(Error('blocked'));
  const pause = vi.spyOn(audio, 'pause').mockImplementation(() => {});
  audio.currentTime = 20;
  Object.defineProperty(audio, 'duration', { value: 100 });
  fireEvent.click(container.querySelector('.bp-btn-main')!);
  await act(async () => {});
  expect(play).toHaveBeenCalledOnce();
  expect(error).toHaveBeenCalledOnce();
  fireEvent.play(audio);
  expect(
    container.querySelector('.bp-btn-main')!.classList.contains('playing'),
  ).toBe(true);
  fireEvent.click(container.querySelector('.bp-btn-main')!);
  expect(pause).toHaveBeenCalledOnce();
  fireEvent.timeUpdate(audio);
  expect(
    (container.querySelector('.bp-progress-fill') as HTMLElement).style.width,
  ).toBe('20%');
  fireEvent.pause(audio);
  audio.dataset.basmala = 'true';
  fireEvent.click(container.querySelector('.bp-btn-main')!);
  await act(async () => {});
  expect(error).toHaveBeenCalledTimes(2);
  fireEvent.ended(audio);
  expect(
    (container.querySelector('.bp-progress-fill') as HTMLElement).style.width,
  ).toBe('0%');
  expect(container.querySelector('.bp-btn-here')).toBeNull();
  fireEvent.click(container.querySelector('.bp-controls button')!);
  expect(seek).toHaveBeenCalledWith('60:1');
  fireEvent.click(container.querySelector('.bp-top')!);
  expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  expect(screen.getByTitle('Previous surah').getAttribute('href')).toBe(
    '/chapter/59',
  );
});

