import { describe, expect, it } from 'vitest';
import { waveformAlignment } from '../../scripts/lib/waveform-alignment';
describe('Decoded audio alignment verification', () => {
  function signal() {
    let state = 17;
    return Float32Array.from({ length: 16000 }, () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296 - 0.5;
    });
  }
  it('identifies a zero-lag copy', () => {
    const a = signal();
    expect(waveformAlignment(a, a)).toEqual({ lagMs: 0, correlation: 1 });
  });
  it('measures a shifted candidate in milliseconds', () => {
    const a = signal(),
      b = new Float32Array(a.length);
    b.set(a.subarray(0, -24), 24);
    const result = waveformAlignment(a, b);
    expect(result.lagMs).toBe(3);
    expect(result.correlation).toBeCloseTo(1);
  });
  it('does not certify silence as a valid alignment', () => {
    expect(
      waveformAlignment(new Float32Array(16000), new Float32Array(16000))
        .correlation,
    ).toBeLessThan(0.9);
  });
});
