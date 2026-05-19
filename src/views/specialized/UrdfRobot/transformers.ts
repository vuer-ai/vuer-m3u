import type { UrdfModel, UrdfRobotInput } from './types';

/**
 * dtype: VectorN — bind each channel to a named joint via `params.urdf` +
 * `params.jointNames`. Both arrays must have the same length as `data`.
 */
export const fromVectorN_namedJoints =
  (params: { urdf: UrdfModel; jointNames: string[] }) =>
  (sample: { ts: number; data: number[] }): UrdfRobotInput => {
    if (sample.data.length !== params.jointNames.length) {
      throw new Error(
        `UrdfRobot.fromVectorN_namedJoints: expected ${params.jointNames.length} channels, got ${sample.data.length}`,
      );
    }
    const angles: Record<string, number> = {};
    for (let i = 0; i < params.jointNames.length; i++) {
      angles[params.jointNames[i]] = sample.data[i];
    }
    return { angles, urdf: params.urdf };
  };
