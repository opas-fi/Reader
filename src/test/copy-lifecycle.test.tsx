import { afterEach, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import CopyButton from '../components/CopyButton';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it.each([false, true])(
  'ignores clipboard completion after unmount (failure: %s)',
  async (failure) => {
    vi.useFakeTimers();
    let finish!: () => void;
    const pending = new Promise<void>((resolve, reject) => {
      finish = () => (failure ? reject(Error('denied')) : resolve());
    });
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn(() => pending) },
    });
    const { unmount } = render(
      <CopyButton text="Text" label="Copy" className="copy-test" />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    unmount();
    await act(async () => finish());
    expect(vi.getTimerCount()).toBe(0);
  },
);
