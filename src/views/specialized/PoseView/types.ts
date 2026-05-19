/**
 * Input schema for PoseView. Position is 3D translation in meters
 * (convention); orientation is a unit quaternion in scalar-last order.
 */
export interface PoseInput {
  position: [number, number, number];
  orientation: [number, number, number, number];
}
