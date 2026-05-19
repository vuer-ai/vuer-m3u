import type { AudioWaveInput } from './types';

/** dtype: Audio — identity passthrough for catalog uniformity. */
export const fromAudio =
  () =>
  (sample: { src: string }): AudioWaveInput => ({ src: sample.src });
