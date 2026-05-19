import type { ImageFrameInput } from './types';

/** dtype: Image — identity passthrough for catalog uniformity. */
export const fromImage =
  () =>
  (sample: { src: string }): ImageFrameInput => ({ src: sample.src });
