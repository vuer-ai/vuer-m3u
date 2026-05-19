import type { JointAngleInput } from './types';

/**
 * dtype: VectorN — N-DoF joint angles in radians. Optional `names` for
 * channel labels in the readout.
 */
export const fromVectorN =
  (params: { names?: string[] } = {}) =>
  (sample: { ts: number; data: number[] }): JointAngleInput => ({
    angles: sample.data,
    names: params.names,
  });

/**
 * dtype: VectorN — pick a subset of channel indices (e.g. arm joints from a
 * full-body state vector).
 */
export const fromVectorN_subset =
  (params: { indices: number[]; names?: string[] }) =>
  (sample: { ts: number; data: number[] }): JointAngleInput => ({
    angles: params.indices.map((i) => sample.data[i]),
    names: params.names,
  });
