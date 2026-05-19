/**
 * Public API for `@vuer-ai/vuer-m3u`.
 *
 * This is a toolkit, not a framework. The library ships:
 *   • Core engine (TimelineClock, Playlist, decoders, interpolators)
 *   • React hooks (useTimeline, useSegment, useTrackSample, …)
 *   • View components (each with its own input schema + named transformers)
 *   • Layout containers (TimelineContainer, TrackerContainer — accept
 *     resolved configs with direct View component refs)
 *   • General transform helpers (sliceData, fieldOf, compose, passthrough)
 *
 * It does NOT ship a registry, a dtype-to-view dispatch table, or a
 * `.dashrc` parser. Apps own those concerns; the library docs walk through
 * the recommended pattern (see the `application/` section).
 */

// ─── Server contract types (suggestions, not enforced) ─────────────────────
export type { Dtype, TrackRow, TimelineMeta } from './dtypes/types';

// ─── Core engine ───────────────────────────────────────────────────────────
export { parsePlaylist } from './core/parser';
export {
  resolveSegment,
  resolveSegmentRange,
  resolveSegmentWindow,
} from './core/segment-resolver';
export { SegmentLoader } from './core/segment-loader';
export { Playlist } from './core/playlist';
export { TimelineClock } from './core/timeline';
export { findBracket } from './core/find-bracket';
export {
  getDecoder,
  registerDecoder,
  jsonlDecoder,
  textDecoder,
  rawDecoder,
} from './core/decoders';

// JSONL line-level types
export type { ContinuousSample, EventEntry } from './core/samples';

// Track normalization
export { samplesNormalizer } from './core/normalize';
export type { Normalizer } from './core/normalize';

// Interpolators
export {
  lerp,
  step,
  nearest,
  slerpQuat,
  sampleTrack,
} from './core/interpolators';
export type { Interpolator, BracketHint } from './core/interpolators';

// Core types
export type {
  ChunkFormat,
  TrackType,
  PlaylistSegment,
  ParsedPlaylist,
  SegmentData,
  SegmentDecoder,
  PlaylistOptions,
  SegmentState,
  TimelineState,
  TrackSamples,
} from './core/types';

// ─── React hooks ───────────────────────────────────────────────────────────
export { usePlaylist } from './react/hooks/use-playlist';
export { useSegment } from './react/hooks/use-segment';
export { useSegmentTrack } from './react/hooks/use-segment-track';
export type {
  SegmentTrackState,
  SegmentTrackOptions,
} from './react/hooks/use-segment-track';
export { useTimeline } from './react/hooks/use-timeline';
export { useClockValue } from './react/hooks/use-clock-value';
export { useMergedTrack } from './react/hooks/use-merged-track';
export type {
  MergedTrackState,
  MergedTrackOptions,
} from './react/hooks/use-merged-track';
export { useTrackSample } from './react/hooks/use-track-sample';
export { useJointAnglesForUrdf } from './react/hooks/use-joint-angles-for-urdf';
export type { UseJointAnglesForUrdfOptions } from './react/hooks/use-joint-angles-for-urdf';
export {
  useMergedEntries,
  mergeContiguousEntries,
} from './react/hooks/use-merged-entries';
export type {
  MergedEntriesState,
  MergedEntriesOptions,
} from './react/hooks/use-merged-entries';

// React context
export {
  ClockContext,
  ClockProvider,
  useClockContext,
} from './react/clock-context';
export type { ClockProviderProps } from './react/clock-context';

// ─── UI primitives ─────────────────────────────────────────────────────────
export { TimelineController } from './react/TimelineController';

// ─── Layout containers (no dispatch — accept resolved configs) ─────────────
export {
  TimelineContainer,
  type TimelineContainerProps,
} from './timeline/TimelineContainer';
export type {
  TimelineContainerConfig,
  ResolvedTrack,
  GroupOverride,
} from './timeline/types/container';
export { TrackerContainer, type TrackerContainerProps } from './react/TrackerContainer';

// ─── General transform helpers ─────────────────────────────────────────────
export { sliceData, fieldOf, compose, passthrough } from './transforms';

// ─── View catalog (generic + specialized) ──────────────────────────────────
// Full-panel components for instant-state display (used by TrackerContainer
// and as TimelineContainer fallbacks). Each ships an `*Input` type + a
// `*Transformers` namespace.
export * from './views';

// ─── Lane catalog ──────────────────────────────────────────────────────────
// Compact horizontal-strip components for multi-track timeline rows (used
// by TimelineContainer). Same transformer contract as views; many lanes
// share schemas with their corresponding views.
export * from './lanes';
