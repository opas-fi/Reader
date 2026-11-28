import { afterEach, expect, it } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { useRef } from 'react';
import {
  readVolume,
  readPreviousVolume,
  setVolume,
  useAudioVolume,
} from '../hooks/useAudioVolume';
import { useModalDialog } from '../hooks/useModalDialog';
import VolumeControl from '../components/VolumeControl';
import { setLanguage } from '../i18n';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it('recovers invalid volume preferences and clamps out-of-range values', () => {
  localStorage.clear();
  expect(readVolume()).toBe(1);
  expect(readPreviousVolume()).toBe(1);
  for (const saved of ['', ' ', 'NaN', 'Infinity', 'bad']) {
    localStorage.setItem('audioVolume', saved);
    expect(readVolume()).toBe(1);
  }
  for (const saved of ['0', '-1', '2', 'bad']) {
    localStorage.setItem('audioPreviousVolume', saved);
    expect(readPreviousVolume()).toBe(1);
  }
  setVolume(-2);
  expect(readVolume()).toBe(0);
  setVolume(2);
  expect(readVolume()).toBe(1);
  setVolume(NaN);
  expect(readVolume()).toBe(1);
  renderHook(() => useAudioVolume({ current: null }));
});

it('keeps the volume panel open for inside clicks and closes it outside', () => {
  setLanguage('en');
  render(<VolumeControl />);
  fireEvent.click(screen.getByRole('button', { name: 'Volume' }));
  fireEvent.pointerDown(screen.getByRole('slider'));
  expect(screen.getByRole('slider')).not.toBeNull();
  fireEvent.keyDown(document, { key: 'ArrowRight' });
  expect(screen.getByRole('slider')).not.toBeNull();
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole('slider')).toBeNull();
});

function EmptyDialog() {
  const ref = useRef<HTMLDivElement>(null);
  useModalDialog(ref, true, () => {});
  return <div ref={ref} role="dialog" tabIndex={-1} />;
}
function FocusDialog() {
  const ref = useRef<HTMLDivElement>(null);
  useModalDialog(ref, true, () => {});
  return (
    <div ref={ref} role="dialog">
      <button>First</button>
      <button>Middle</button>
      <button>Last</button>
    </div>
  );
}
it('traps focus entering from outside and lets middle controls receive Tab normally', () => {
  const previous = document.createElement('button');
  document.body.append(previous);
  previous.focus();
  const { unmount } = render(<FocusDialog />);
  const first = screen.getByRole('button', { name: 'First' }),
    last = screen.getByRole('button', { name: 'Last' }),
    middle = screen.getByRole('button', { name: 'Middle' });
  previous.focus();
  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(last);
  previous.focus();
  fireEvent.keyDown(document, { key: 'Tab' });
  expect(document.activeElement).toBe(first);
  middle.focus();
  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(middle);
  fireEvent.keyDown(document, { key: 'Tab' });
  expect(document.activeElement).toBe(middle);
  previous.remove();
  unmount();
});
it('does not register modal keyboard handling without a mounted dialog', () => {
  const close = () => {
    throw Error('No dialog was opened');
  };
  renderHook(() => useModalDialog({ current: null }, true, close));
  fireEvent.keyDown(document, { key: 'Escape' });
});
it('focuses an empty modal and traps Tab without requiring an interactive child', () => {
  render(<EmptyDialog />);
  const dialog = screen.getByRole('dialog');
  expect(document.activeElement).toBe(dialog);
  fireEvent.keyDown(document, { key: 'Tab' });
  expect(document.activeElement).toBe(dialog);
  fireEvent.keyDown(document, { key: 'ArrowDown' });
  expect(document.activeElement).toBe(dialog);
});
