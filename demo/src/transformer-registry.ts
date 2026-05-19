/**
 * (componentName, transformerName) → factory map. Keyed by component name
 * (lane or view). Many lanes share their input schema with the matching
 * view, but the registry is flat — apps simply look up by whatever name
 * the binding used in `.dashrc`.
 */
import {
  // Lane transformers
  LineChartLaneTransformers, MarkerLaneTransformers, PillLaneTransformers, VideoLaneTransformers,
  // View transformers
  ScalarLineTransformers, VectorLineTransformers, EventDotTransformers, IntervalPillTransformers,
  PoseTransformers, JointAngleTransformers, ImuChartTransformers, ImuGizmoTransformers,
  ActionLabelTransformers, SubtitleTransformers, DetectionBoxTransformers, BarTrackTransformers,
} from '@vuer-ai/vuer-m3u';

export const TRANSFORMERS = {
  // lanes
  LineChartLane: LineChartLaneTransformers,
  MarkerLane: MarkerLaneTransformers,
  PillLane: PillLaneTransformers,
  VideoLane: VideoLaneTransformers,
  // views
  ScalarLineView: ScalarLineTransformers,
  VectorLineView: VectorLineTransformers,
  EventDotView: EventDotTransformers,
  IntervalPillView: IntervalPillTransformers,
  PoseView: PoseTransformers,
  JointAngleView: JointAngleTransformers,
  ImuChartView: ImuChartTransformers,
  ImuGizmoView: ImuGizmoTransformers,
  ActionLabelView: ActionLabelTransformers,
  SubtitleView: SubtitleTransformers,
  DetectionBoxView: DetectionBoxTransformers,
  BarTrackView: BarTrackTransformers,
} as const;
