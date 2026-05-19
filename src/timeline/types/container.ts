import type { ComponentType } from 'react';

/**
 * App-supplied per-row binding. The application has already resolved view
 * names to component references and built any needed transformer functions
 * before passing this in.
 */
export interface ResolvedTrack {
  /** Episode-relative path. Doubles as React key + tree position. */
  path: string;
  /**
   * Lane component for compact timeline-row display. Used by
   * `<TimelineContainer>`. When absent, the container falls back to
   * `View`, then to a placeholder.
   */
  Lane?: ComponentType<Record<string, unknown>>;
  /**
   * View component for full-panel display. Used by `<TrackerContainer>`
   * and as the `<TimelineContainer>` fallback when no `Lane` is set.
   */
  View?: ComponentType<Record<string, unknown>>;
  /** Forwarded to View as additional props. */
  viewProps?: Record<string, unknown>;
  /** m3u8 URL — forwarded to View as `src`. */
  src?: string;
  /** Inline data — forwarded to View as `data`. Mutually exclusive with `src`. */
  data?: unknown[];
  /** Transformer fn — forwarded to View as `transformer`. */
  transformer?: (sample: unknown) => unknown;
  /** Display label override; defaults to path leaf. */
  name?: string;
  /** Row height in px; defaults to FALLBACK_ROW_HEIGHT. */
  height?: number;
  /** Tree-row icon (lucide name or URL). */
  icon?: string;
  color?: string;
  hidden?: boolean;
  /** Optional disambiguator if the same path is bound twice in dashrc
   *  (rare — main view + thumbnail of the same camera). */
  slot?: string;
}

/**
 * Per-group presentation override, keyed by path prefix. Absent prefixes
 * use defaults (path-leaf as label, expanded = true).
 */
export interface GroupOverride {
  name?: string;
  color?: string;
  icon?: string;
  expanded?: boolean;
}

/**
 * Resolved configuration consumed by `<TimelineContainer>`. Apps build this
 * from their own `.dashrc` (or equivalent) plus the server's `TrackRow[]`.
 */
export interface TimelineContainerConfig {
  /** Episode/timeline identifier (e.g. "episode_3"). */
  id: string;
  /** Canonical duration in seconds. */
  duration: number;
  /** Default frame rate. */
  fps?: number;
  /** Display name. */
  name?: string;
  /** Description / task instruction. */
  description?: string;
  /** Resolved track bindings (each row references a View component). */
  tracks: ResolvedTrack[];
  /** Optional path-prefix overrides. */
  groups?: Record<string, GroupOverride>;
}
