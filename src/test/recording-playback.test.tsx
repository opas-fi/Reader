import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react';
import PageAudio from '../components/PageAudio';
import { setLanguage } from '../i18n';
import { resolveAudioSource } from '../hooks/useAudioSource';
import { RECITERS } from '../types';
import {installAyahMedia} from './ayah-test-fixtures';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Cross-chapter playback and recording identity', () => {
  it('does not skip verses when timeupdate and ended arrive together',async()=>{
    const media=installAyahMedia();setLanguage('en');const {container}=render(<PageAudio page={604}/>),audio=container.querySelector('audio')!;fireEvent.click(container.querySelector('.page-play-button')!);
    for(const stem of ['001001','112001','112002','112003','112004','001001','113001']){await waitFor(()=>expect(audio.src).toContain(stem+'.mp3'));fireEvent.loadedMetadata(audio);media.metadata(audio);await waitFor(()=>expect(container.querySelector('.page-play-button')?.textContent).toBe('Ⅱ'));audio.currentTime=100;fireEvent.timeUpdate(audio);expect(audio.src).toContain(stem+'.mp3');await act(async()=>{fireEvent.ended(audio);fireEvent.ended(audio);});}
  });
  it('uses the exact recorded URL instead of constructing a CDN pattern', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          '7/37': {
            url: 'https://example.test/exact-recording.mp3',
            status: 'timing-bound',
          },
        }),
      })),
    );
    expect(await resolveAudioSource(RECITERS[0], 37)).toBe(
      'https://example.test/exact-recording.mp3',
    );
  });
  it('refuses audio whose timing or local-file identity is mismatched', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          '7/37': {
            url: 'https://example.test/file.mp3',
            status: 'mismatch',
            error: 'checksum',
          },
        }),
      })),
    );
    await expect(resolveAudioSource(RECITERS[0], 37)).rejects.toThrow(
      'identity mismatch',
    );
  });
});
