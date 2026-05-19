import type { VideoLaneInput } from './types';

/** dtype: Video — passthrough; the lane reads `src` and renders segment markers. */
export const fromVideo =
  () =>
  (sample: { src: string }): VideoLaneInput => ({ src: sample.src });
