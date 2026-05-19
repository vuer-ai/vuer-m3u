import type { BarTrackInput } from './types';

/** dtype: Scalar — `{ts, data: number}`. Renders as a single bar. */
export const fromScalar =
  (params: { name?: string } = {}) =>
  (sample: { ts: number; data: number }): BarTrackInput => ({
    values: [sample.data],
    channelNames: params.name ? [params.name] : undefined,
  });

/** dtype: VectorN — `{ts, data: number[]}`. One bar per channel. */
export const fromVectorN =
  (params: { channelNames?: string[] } = {}) =>
  (sample: { ts: number; data: number[] }): BarTrackInput => ({
    values: sample.data,
    channelNames: params.channelNames,
  });
