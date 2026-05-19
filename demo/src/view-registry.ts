/**
 * App-owned registries. Two parallel typed maps:
 *   • LANES — compact strips for multi-track timeline rows
 *   • VIEWS — full panels for tracker / detail display
 *
 * The library never indexes into these; apps own the names → component
 * mapping. Adding a custom component is just import + add to the object.
 */
import {
  // Lanes (compact strips)
  LineChartLane, MarkerLane, PillLane, VideoLane,
  // Generic views (small full-panel)
  ScalarLineView, VectorLineView, EventDotView, IntervalPillView,
  AudioWaveView, ImageFrameView,
  // Specialized views (large full-panel)
  VideoPlayer, PoseView, JointAngleView, ImuChartView, ImuGizmoView,
  ActionLabelView, SubtitleView, DetectionBoxView, BarTrackView,
} from '@vuer-ai/vuer-m3u';

export const LANES = {
  LineChartLane, MarkerLane, PillLane, VideoLane,
} as const;

export const VIEWS = {
  ScalarLineView, VectorLineView, EventDotView, IntervalPillView,
  AudioWaveView, ImageFrameView,
  VideoPlayer, PoseView, JointAngleView, ImuChartView, ImuGizmoView,
  ActionLabelView, SubtitleView, DetectionBoxView, BarTrackView,
} as const;

export type LaneName = keyof typeof LANES;
export type ViewName = keyof typeof VIEWS;
