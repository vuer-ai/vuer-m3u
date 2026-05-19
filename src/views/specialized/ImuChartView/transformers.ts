import type { ImuInput } from './types';

/**
 * dtype: VectorN (6 channels) — `[ax, ay, az, gx, gy, gz]`. Runtime-validates
 * `data.length === 6`.
 */
export const fromVectorN6_accelGyro =
  () =>
  (sample: { ts: number; data: number[] }): ImuInput => {
    if (sample.data.length !== 6) {
      throw new Error(
        `ImuChartView.fromVectorN6_accelGyro: expected data.length === 6, got ${sample.data.length}`,
      );
    }
    return {
      accel: [sample.data[0], sample.data[1], sample.data[2]],
      gyro: [sample.data[3], sample.data[4], sample.data[5]],
    };
  };

/**
 * dtype: VectorN (6 channels) — same shape but `[gx, gy, gz, ax, ay, az]`.
 */
export const fromVectorN6_gyroAccel =
  () =>
  (sample: { ts: number; data: number[] }): ImuInput => {
    if (sample.data.length !== 6) {
      throw new Error(
        `ImuChartView.fromVectorN6_gyroAccel: expected data.length === 6, got ${sample.data.length}`,
      );
    }
    return {
      gyro: [sample.data[0], sample.data[1], sample.data[2]],
      accel: [sample.data[3], sample.data[4], sample.data[5]],
    };
  };

/**
 * Custom slice: pick accel + gyro from arbitrary index ranges in a longer
 * VectorN sample. Validates each slice produces exactly 3 values.
 */
export const fromCustom =
  (params: { accelSlice: [number, number]; gyroSlice: [number, number] }) =>
  (sample: { ts: number; data: number[] }): ImuInput => {
    const a = sample.data.slice(...params.accelSlice);
    const g = sample.data.slice(...params.gyroSlice);
    if (a.length !== 3 || g.length !== 3) {
      throw new Error(
        `ImuChartView.fromCustom: expected 3-channel slices, got accel.length=${a.length}, gyro.length=${g.length}`,
      );
    }
    return {
      accel: [a[0], a[1], a[2]],
      gyro: [g[0], g[1], g[2]],
    };
  };
