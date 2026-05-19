/**
 * Suggested server contract types.
 *
 * `Dtype` is a flat enum of geometric primitives + discrete events + opaque
 * containers. It describes WHAT data is, not HOW to render it. The library
 * exports these as type-only suggestions — there is no registry, no
 * validation, no string lookup. Apps may use these types or their own.
 *
 * View dispatch lives entirely in the application: app reads its `.dashrc`,
 * resolves view names + transformer factories to runtime references, and
 * passes a `TimelineContainerConfig` (see `../timeline/types/container.ts`)
 * to `<TimelineContainer>`.
 */

/**
 * Flat dtype enum (10 values). Every value carries its own structural layout:
 *
 * Geometric primitives:
 *   Scalar     — R; 1 number per sample
 *   Vector3    — R^3 fixed; 3 numbers
 *   VectorN    — R^N; N inferred from `data.length` of the first decoded sample
 *   Quaternion — unit quaternion S^3; 4 numbers, |q|=1, slerp
 *   Transform  — SE(3) as 7-tuple [x, y, z, qx, qy, qz, qw]
 *
 * Discrete events:
 *   Event      — instant {ts, label, ...}
 *   Interval   — duration {ts, te, label, ...}
 *
 * Container types (opaque bytes):
 *   Video      — HLS TS / fMP4
 *   Audio      — HLS AAC
 *   Image      — single-frame or frame-series
 *
 * No track-level shape declaration. Transformers that need a specific N
 * (e.g. fromVectorN6_accelGyro expects 6) check `data.length` at runtime.
 */
export type Dtype =
  | 'Scalar'
  | 'Vector3'
  | 'VectorN'
  | 'Quaternion'
  | 'Transform'
  | 'Event'
  | 'Interval'
  | 'Video'
  | 'Audio'
  | 'Image';

/**
 * Suggested track shape returned by a server.
 *
 * `path` is the structural location of the track — episode-relative,
 * slash-separated for hierarchy, and unique within an episode. It doubles as:
 *   • dataset schema coordinate (stable across episodes of the same dataset)
 *   • React key (unique within an episode)
 *   • join key with `.dashrc` bindings
 *
 * NOT globally unique — to identify across episodes, construct
 * `(episodeId, path)` at the app layer.
 */
export interface TrackRow {
  path: string;
  dtype: Dtype;
  /** m3u8 playlist URL. Mutually exclusive with `data`. */
  src?: string;
  /** Inline data; shape determined by the dtype. Mutually exclusive with `src`. */
  data?: unknown[];
}

/**
 * Episode-level metadata. Optional structured fields support common patterns
 * (LeRobot task description, normalization stats, episode indexing). The
 * untyped `meta` bag is for app-specific extensions.
 */
export interface TimelineMeta {
  /** Episode/timeline identifier (e.g. "episode_3"). Distinct from any
   *  track-level concept. */
  id: string;
  /** Canonical duration in seconds (float). */
  duration: number;
  /** Default frame rate; views may override. */
  fps?: number;
  /** Optional wall-clock anchor (Unix seconds). */
  t0?: number;
  /** Human-readable description, often a task instruction (LeRobot convention). */
  taskDescription?: string;
  /** Index of this episode within a multi-episode dataset. */
  episodeIndex?: number;
  /** Per-track normalization stats keyed by `path`. */
  normalization?: Record<string, { mean: number[]; std: number[] }>;
  meta?: Record<string, unknown>;
}
