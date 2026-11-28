import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n';
import MiniPlayer from '../components/MiniPlayer';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe('Chapter play selection', () => {
  it('does not issue playback requests without a mounted media element', () => {
    const seek = vi.fn();
    const { container } = render(
      <MemoryRouter>
        <MiniPlayer
          chapterId={1}
          selectedVerse={1}
          activeVerseKey={null}
          chapterName="Opening"
          audioUrl="/1.mp3"
          prevId={null}
          nextId={2}
          firstVisibleVerseKey={null}
          onSeekToVerse={seek}
        />
      </MemoryRouter>,
    );
    fireEvent.click(container.querySelector('.bp-btn-main')!);
    expect(seek).not.toHaveBeenCalled();
  });
  it.each([
    ['', true],
    ['/1.mp3', false],
  ])('disables unavailable playback (%s / ready %s)', (audioUrl, ready) => {
    const seek = vi.fn();
    const { container } = render(
      <MemoryRouter>
        <audio />
        <MiniPlayer
          chapterId={1}
          selectedVerse={1}
          activeVerseKey={null}
          chapterName="Opening"
          audioUrl={String(audioUrl)}
          ready={Boolean(ready)}
          prevId={null}
          nextId={null}
          firstVisibleVerseKey={null}
          onSeekToVerse={seek}
        />
      </MemoryRouter>,
    );
    const play = container.querySelector('.bp-btn-main') as HTMLButtonElement;
    expect(play.disabled).toBe(true);
    fireEvent.click(play);
    expect(seek).not.toHaveBeenCalled();
  });
  it('resumes a paused Basmala instead of restarting its chapter request', () => {
    const seek = vi.fn();
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue();
    const { container } = render(
      <MemoryRouter>
        <audio data-basmala="true" />
        <MiniPlayer
          chapterId={2}
          selectedVerse={1}
          activeVerseKey={null}
          chapterName="Al-Baqarah"
          audioUrl="/2.mp3"
          prevId={1}
          nextId={3}
          firstVisibleVerseKey="2:1"
          onSeekToVerse={seek}
        />
      </MemoryRouter>,
    );
    container.querySelector('audio')!.currentTime = 2;
    fireEvent.click(screen.getByRole('button', { name: 'Toista ääni' }));
    expect(play).toHaveBeenCalled();
    expect(seek).not.toHaveBeenCalled();
    expect(container.querySelector('audio')!.currentTime).toBe(2);
  });
  it('seeks to the selected verse instead of playing from zero', () => {
    const seek = vi.fn();
    render(
      <MemoryRouter>
        <audio />
        <MiniPlayer
          chapterId={6}
          selectedVerse={12}
          activeVerseKey={null}
          chapterName="Al-Anam"
          audioUrl="/6.mp3"
          prevId={5}
          nextId={7}
          firstVisibleVerseKey="6:1"
          onSeekToVerse={seek}
        />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Toista ääni' }));
    expect(seek).toHaveBeenCalledWith('6:12');
  });
  it('resumes media time when the selected verse is already active', () => {
    const seek = vi.fn();
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue();
    const { container } = render(
      <MemoryRouter>
        <audio />
        <MiniPlayer
          chapterId={6}
          selectedVerse={12}
          activeVerseKey="6:12"
          chapterName="Al-Anam"
          audioUrl="/6.mp3"
          prevId={5}
          nextId={7}
          firstVisibleVerseKey="6:10"
          onSeekToVerse={seek}
        />
      </MemoryRouter>,
    );
    container.querySelector('audio')!.currentTime = 200;
    fireEvent.click(screen.getByRole('button', { name: 'Toista ääni' }));
    expect(play).toHaveBeenCalled();
    expect(seek).not.toHaveBeenCalled();
  });
});
