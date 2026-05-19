/**
 * URDF model — opaque to this library. Apps load and parse URDF (e.g. via
 * @vuer-ai/vuer) and pass the parsed model in. The view only needs joint
 * names + the angle-binding contract.
 */
export interface UrdfModel {
  /** Joint names defined in the URDF, in the order the robot expects them. */
  jointNames: string[];
  /** Opaque app-side handle (parsed XML, three.js group, etc.). */
  handle?: unknown;
}

export interface UrdfRobotInput {
  /** Map of joint name → angle (radians). */
  angles: Record<string, number>;
  /** Reference to the URDF model the angles bind into. */
  urdf: UrdfModel;
}
