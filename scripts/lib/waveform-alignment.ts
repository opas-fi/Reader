/** Cross-correlate decoded mono 8 kHz samples; positive lag means candidate is later. */
export function waveformAlignment(
  reference: Float32Array,
  candidate: Float32Array,
) {
  let correlation = -Infinity,
    lagSamples = 0;
  for (let lag = -1280; lag <= 1280; lag += 2) {
    let dot = 0,
      left = 0,
      right = 0;
    const start = Math.max(0, -lag),
      end = Math.min(reference.length, candidate.length - lag);
    for (let i = start; i < end; i += 2) {
      const a = reference[i],
        b = candidate[i + lag];
      dot += a * b;
      left += a * a;
      right += b * b;
    }
    const value = dot / Math.sqrt(left * right || 1);
    if (value > correlation) {
      correlation = value;
      lagSamples = lag;
    }
  }
  return { lagMs: lagSamples / 8, correlation };
}
