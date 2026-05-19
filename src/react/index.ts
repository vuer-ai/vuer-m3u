// React layer entry — hooks, context, controller. View components are
// exported from `src/views/` (top-level package barrel re-exports them).

export { usePlaylist } from './hooks/use-playlist';
export { useSegment } from './hooks/use-segment';
export { useSegmentTrack } from './hooks/use-segment-track';
export type { SegmentTrackState, SegmentTrackOptions } from './hooks/use-segment-track';
export { useTimeline } from './hooks/use-timeline';
export { useClockValue } from './hooks/use-clock-value';
export { useMergedTrack } from './hooks/use-merged-track';
export type { MergedTrackState, MergedTrackOptions } from './hooks/use-merged-track';
export { useTrackSample } from './hooks/use-track-sample';
export { useJointAnglesForUrdf } from './hooks/use-joint-angles-for-urdf';
export type { UseJointAnglesForUrdfOptions } from './hooks/use-joint-angles-for-urdf';
export { useDarkMode } from './hooks/use-dark-mode';
export { ClockProvider, useClockContext } from './clock-context';
export type { ClockProviderProps } from './clock-context';
export { TimelineController } from './TimelineController';
export { TrackerContainer } from './TrackerContainer';
export type { TrackerContainerProps } from './TrackerContainer';
