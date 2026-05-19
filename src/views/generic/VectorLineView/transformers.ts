import type { VectorLineInput } from './types';

/**
 * dtype: VectorN — `{ts, data: number[]}`. Identity projection; passes
 * channel metadata through if supplied.
 */
export const fromVectorN =
  (params: { channelNames?: string[]; channelGroups?: string[][] } = {}) =>
  (sample: { ts: number; data: number[] }): VectorLineInput => ({
    values: sample.data,
    channelNames: params.channelNames,
    channelGroups: params.channelGroups,
  });

/**
 * dtype: Vector3 — `{ts, data: [x, y, z]}`. Names default to ['x','y','z'].
 */
export const fromVector3 =
  (params: { channelNames?: [string, string, string] } = {}) =>
  (sample: { ts: number; data: number[] }): VectorLineInput => {
    if (sample.data.length !== 3) {
      throw new Error(
        `VectorLineView.fromVector3: expected data.length === 3, got ${sample.data.length}`,
      );
    }
    return {
      values: sample.data,
      channelNames: params.channelNames ?? ['x', 'y', 'z'],
    };
  };

/**
 * dtype: Quaternion — `{ts, data: [qx, qy, qz, qw]}`. Names default to
 * ['qx','qy','qz','qw']. Note: this view shows components as 4 curves,
 * not as a rotation gizmo (use AxisGizmoView in specialized for that).
 */
export const fromQuaternion =
  () =>
  (sample: { ts: number; data: number[] }): VectorLineInput => {
    if (sample.data.length !== 4) {
      throw new Error(
        `VectorLineView.fromQuaternion: expected data.length === 4, got ${sample.data.length}`,
      );
    }
    return {
      values: sample.data,
      channelNames: ['qx', 'qy', 'qz', 'qw'],
    };
  };

/**
 * dtype: Transform — `{ts, data: [x,y,z, qx,qy,qz,qw]}`. Renders as 7 curves
 * grouped by translation / orientation.
 */
export const fromTransform =
  () =>
  (sample: { ts: number; data: number[] }): VectorLineInput => {
    if (sample.data.length !== 7) {
      throw new Error(
        `VectorLineView.fromTransform: expected data.length === 7, got ${sample.data.length}`,
      );
    }
    return {
      values: sample.data,
      channelNames: ['x', 'y', 'z', 'qx', 'qy', 'qz', 'qw'],
      channelGroups: [
        ['x', 'y', 'z'],
        ['qx', 'qy', 'qz', 'qw'],
      ],
    };
  };
