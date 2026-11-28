import { describe, expect, it } from 'vitest';
import { fallbackWordData } from '../utils/fallbackWordData';
describe('Canonical text fallback', () => {
  it('retains the composite displayed word for 37:130 even if its word file is unavailable', () => {
    const words = fallbackWordData('37:130', 'سَلَامٌ عَلَى إِلْ يَاسِينَ');
    expect(words).toEqual([
      { pos: 1, ar: 'سَلَامٌ' },
      { pos: 2, ar: 'عَلَى' },
      { pos: 3, ar: 'إِلْ يَاسِينَ' },
    ]);
  });
  it('does not invent grouping for unrelated verses', () =>
    expect(fallbackWordData('1:1', 'one two')).toEqual([
      { pos: 1, ar: 'one' },
      { pos: 2, ar: 'two' },
    ]));
});
