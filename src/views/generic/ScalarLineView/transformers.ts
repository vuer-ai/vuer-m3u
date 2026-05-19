import type { ScalarLineInput } from './types';

/**
 * dtype: Scalar — `{ts, data: number}`. No params. Identity projection.
 */
export const fromScalar =
  () =>
  (sample: { ts: number; data: number }): ScalarLineInput => ({
    value: sample.data,
  });

/**
 * dtype: VectorN — pick a single channel by index. Runtime-validates the
 * channel index against `data.length` of the first sample.
 */
export const fromVectorN =
  (params: { channelIndex: number }) =>
  (sample: { ts: number; data: number[] }): ScalarLineInput => {
    if (params.channelIndex < 0 || params.channelIndex >= sample.data.length) {
      throw new Error(
        `ScalarLineView.fromVectorN: channelIndex ${params.channelIndex} out of range (data.length=${sample.data.length})`,
      );
    }
    return { value: sample.data[params.channelIndex] };
  };
