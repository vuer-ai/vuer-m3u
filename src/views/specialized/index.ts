/**
 * Specialized views — each has a typed input schema and ships named
 * transformers that map from one or more dtypes into that schema. Apps
 * import the component + the transformer they need from this catalog.
 */

export * from './PoseView';
export * from './SubtitleView';
export * from './ActionLabelView';
export * from './DetectionBoxView';
export * from './BarTrackView';
export * from './JointAngleView';
export * from './ImuChartView';
export * from './ImuGizmoView';
export * from './UrdfRobot';
