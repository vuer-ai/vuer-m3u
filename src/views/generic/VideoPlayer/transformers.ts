import type { VideoPlayerInput } from './types';

/**
 * dtype: Video — identity passthrough. The view consumes `src` directly;
 * this exists for catalog uniformity. Apps may set `transformer` to this
 * or omit it entirely.
 */
export const fromVideo =
  () =>
  (sample: { src: string }): VideoPlayerInput => ({ src: sample.src });
