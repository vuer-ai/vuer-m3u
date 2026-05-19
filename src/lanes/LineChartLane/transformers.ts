import type { LineChartLaneInput } from './types';

/** dtype: VectorN — pass-through with optional channel naming. */
export const fromVectorN =
  (params: { channelNames?: string[]; channelGroups?: string[][] } = {}) =>
  (sample: { ts: number; data: number[] }): LineChartLaneInput => ({
    values: sample.data,
    channelNames: params.channelNames,
    channelGroups: params.channelGroups,
  });

/** dtype: Scalar — single curve. */
export const fromScalar =
  (params: { name?: string } = {}) =>
  (sample: { ts: number; data: number }): LineChartLaneInput => ({
    values: [sample.data],
    channelNames: params.name ? [params.name] : ['value'],
  });

/** dtype: Transform — 7-tuple split into translation + quaternion groups. */
export const fromTransform =
  () =>
  (sample: { ts: number; data: number[] }): LineChartLaneInput => {
    if (sample.data.length !== 7) {
      throw new Error(
        `LineChartLane.fromTransform: expected data.length === 7, got ${sample.data.length}`,
      );
    }
    return {
      values: sample.data,
      channelNames: ['x', 'y', 'z', 'qx', 'qy', 'qz', 'qw'],
      channelGroups: [['x', 'y', 'z'], ['qx', 'qy', 'qz', 'qw']],
    };
  };

/** dtype: Quaternion — 4 channels labeled qx/qy/qz/qw. */
export const fromQuaternion =
  () =>
  (sample: { ts: number; data: number[] }): LineChartLaneInput => {
    if (sample.data.length !== 4) {
      throw new Error(
        `LineChartLane.fromQuaternion: expected data.length === 4, got ${sample.data.length}`,
      );
    }
    return { values: sample.data, channelNames: ['qx', 'qy', 'qz', 'qw'] };
  };

/** dtype: Vector3 — 3 channels labeled x/y/z. */
export const fromVector3 =
  (params: { channelNames?: [string, string, string] } = {}) =>
  (sample: { ts: number; data: number[] }): LineChartLaneInput => {
    if (sample.data.length !== 3) {
      throw new Error(
        `LineChartLane.fromVector3: expected data.length === 3, got ${sample.data.length}`,
      );
    }
    return {
      values: sample.data,
      channelNames: params.channelNames ?? ['x', 'y', 'z'],
    };
  };
