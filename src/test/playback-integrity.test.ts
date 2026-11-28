import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveAudioSource } from '../hooks/useAudioSource';
import { RECITERS } from '../types';
import { arabicWords } from '../utils/arabicWords';
import verses from '../../public/data/verses/6.json';
import words from '../../public/data/words/6.json';
afterEach(() => vi.unstubAllGlobals());
describe('Playback data integrity', () => {
  it('maps chapter 6 display words to canonical positions without counting spaces or pause marks', () => {
    for (const verse of verses) {
      const canonical = (
        words as Record<string, { pos: number; ar: string }[]>
      )[verse.key];
      expect(arabicWords(verse.arabic).length).toBe(canonical.length);
    }
    expect(arabicWords(verses[0].arabic)[0]).toBe('ٱلْحَمْدُ');
  });
  it('prefers a real local file outside the former fixed range', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ['/audio/mishari_al_afasy/6.mp3'],
      })),
    );
    expect(await resolveAudioSource(RECITERS[0], 6)).toBe(
      '/audio/mishari_al_afasy/6.mp3',
    );
  });
  it('uses external audio if a formerly local chapter is actually absent', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => [] })),
    );
    expect(await resolveAudioSource(RECITERS[0], 78)).toBe(
      RECITERS[0].cdnBase + '78.mp3',
    );
  });
  it('falls back safely if the inventory cannot be read', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('offline');
      }),
    );
    expect(await resolveAudioSource(RECITERS[0], 6)).toBe(
      RECITERS[0].cdnBase + '6.mp3',
    );
  });
});
