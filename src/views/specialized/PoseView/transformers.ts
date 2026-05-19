import type { PoseInput } from './types';

/**
 * dtype: Transform — split 7-tuple [x, y, z, qx, qy, qz, qw]. No params.
 */
export const fromTransform =
  () =>
  (sample: { ts: number; data: number[] }): PoseInput => {
    if (sample.data.length !== 7) {
      throw new Error(
        `PoseView.fromTransform: expected data.length === 7, got ${sample.data.length}`,
      );
    }
    return {
      position: [sample.data[0], sample.data[1], sample.data[2]],
      orientation: [sample.data[3], sample.data[4], sample.data[5], sample.data[6]],
    };
  };

/**
 * dtype: VectorN (6 channels) — `[x, y, z, roll, pitch, yaw]`. Converts
 * Euler angles to a unit quaternion (scalar-last) using the requested order.
 *
 * Currently supports `'xyz'` (intrinsic). Other orders raise a clear error
 * (extend as needed).
 */
export const fromVectorN_xyzEuler =
  (params: { eulerOrder: 'xyz' | 'zyx' | 'zxy' }) =>
  (sample: { ts: number; data: number[] }): PoseInput => {
    if (sample.data.length !== 6) {
      throw new Error(
        `PoseView.fromVectorN_xyzEuler: expected data.length === 6, got ${sample.data.length}`,
      );
    }
    const [x, y, z, r, p, yw] = sample.data;
    return {
      position: [x, y, z],
      orientation: eulerToQuat(r, p, yw, params.eulerOrder),
    };
  };

function eulerToQuat(
  r: number,
  p: number,
  y: number,
  order: 'xyz' | 'zyx' | 'zxy',
): [number, number, number, number] {
  const cr = Math.cos(r / 2), sr = Math.sin(r / 2);
  const cp = Math.cos(p / 2), sp = Math.sin(p / 2);
  const cy = Math.cos(y / 2), sy = Math.sin(y / 2);
  if (order === 'xyz') {
    return [
      sr * cp * cy + cr * sp * sy,
      cr * sp * cy - sr * cp * sy,
      cr * cp * sy + sr * sp * cy,
      cr * cp * cy - sr * sp * sy,
    ];
  }
  if (order === 'zyx') {
    return [
      cy * cp * sr - sy * sp * cr,
      cy * sp * cr + sy * cp * sr,
      sy * cp * cr - cy * sp * sr,
      cy * cp * cr + sy * sp * sr,
    ];
  }
  if (order === 'zxy') {
    return [
      cy * sr * cp - sy * cr * sp,
      cy * cr * sp + sy * sr * cp,
      sy * cr * cp + cy * sr * sp,
      cy * cr * cp - sy * sr * sp,
    ];
  }
  throw new Error(`PoseView.fromVectorN_xyzEuler: unsupported eulerOrder "${order}"`);
}

/**
 * dtype: VectorN (16 channels) — flattened 4×4 row-major matrix. Extracts
 * translation column + rotation submatrix → quaternion.
 */
export const fromMatrix4 =
  () =>
  (sample: { ts: number; data: number[] }): PoseInput => {
    const m = sample.data;
    if (m.length !== 16) {
      throw new Error(
        `PoseView.fromMatrix4: expected data.length === 16, got ${m.length}`,
      );
    }
    const tx = m[3], ty = m[7], tz = m[11];
    return {
      position: [tx, ty, tz],
      orientation: matrix3ToQuat([
        [m[0], m[1], m[2]],
        [m[4], m[5], m[6]],
        [m[8], m[9], m[10]],
      ]),
    };
  };

function matrix3ToQuat(m: number[][]): [number, number, number, number] {
  const t = m[0][0] + m[1][1] + m[2][2];
  let qw: number, qx: number, qy: number, qz: number;
  if (t > 0) {
    const s = 0.5 / Math.sqrt(t + 1);
    qw = 0.25 / s;
    qx = (m[2][1] - m[1][2]) * s;
    qy = (m[0][2] - m[2][0]) * s;
    qz = (m[1][0] - m[0][1]) * s;
  } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
    const s = 2 * Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]);
    qw = (m[2][1] - m[1][2]) / s;
    qx = 0.25 * s;
    qy = (m[0][1] + m[1][0]) / s;
    qz = (m[0][2] + m[2][0]) / s;
  } else if (m[1][1] > m[2][2]) {
    const s = 2 * Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]);
    qw = (m[0][2] - m[2][0]) / s;
    qx = (m[0][1] + m[1][0]) / s;
    qy = 0.25 * s;
    qz = (m[1][2] + m[2][1]) / s;
  } else {
    const s = 2 * Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]);
    qw = (m[1][0] - m[0][1]) / s;
    qx = (m[0][2] + m[2][0]) / s;
    qy = (m[1][2] + m[2][1]) / s;
    qz = 0.25 * s;
  }
  return [qx, qy, qz, qw];
}
