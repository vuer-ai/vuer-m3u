export interface JointAngleInput {
  /** Joint angles in radians (length = N joints). */
  angles: number[];
  /** Optional joint names; falls back to "j0..jN-1". */
  names?: string[];
}
