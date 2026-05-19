/**
 * Resolves a `.dashrc` + `serverTracks` pair into TWO container configs:
 *
 *   • timeline → consumed by <TimelineContainer> (compact lanes)
 *   • tracker  → consumed by <TrackerContainer>  (full panels)
 *
 * Conceptual model:
 *   • `serverTracks` is the catalog of available trackdata (path + dtype + src).
 *     Stable across episodes of a dataset.
 *   • `.dashrc` is the layout config — which trackdata renders where.
 *     The same path may appear in both sections or multiple times in either;
 *     the trackdata ↔ display relationship is many-to-many.
 *   • The resolver joins each binding to its trackdata by `path`, looks up
 *     the named component, and builds the transformer factory with its params.
 */
import type { TimelineContainerConfig, TrackRow } from '@vuer-ai/vuer-m3u';
import { LANES, VIEWS, type LaneName, type ViewName } from './view-registry';
import { TRANSFORMERS } from './transformer-registry';

export interface TimelineBinding {
  path: string;
  lane: LaneName;
  viewProps?: Record<string, unknown>;
  transformer?: { name: string; params?: Record<string, unknown> };
  name?: string;
  height?: number;
  color?: string;
  icon?: string;
}

export interface TrackerBinding {
  path: string;
  view: ViewName;
  viewProps?: Record<string, unknown>;
  transformer?: { name: string; params?: Record<string, unknown> };
  name?: string;
  height?: number;
  color?: string;
  icon?: string;
}

export interface DashRc {
  id: string;
  name?: string;
  description?: string;
  duration: number;
  fps?: number;
  /** Bindings rendered as lanes in <TimelineContainer>. */
  timeline?: TimelineBinding[];
  /** Bindings rendered as panels in <TrackerContainer>. */
  tracker?: TrackerBinding[];
}

export interface ResolvedDashboard {
  meta: { id: string; name?: string; description?: string; duration: number; fps?: number };
  /** Resolved config for <TimelineContainer>. Empty `tracks` if no timeline section. */
  timeline: TimelineContainerConfig;
  /** Resolved config for <TrackerContainer>. Empty `tracks` if no tracker section. */
  tracker: TimelineContainerConfig;
}

export function resolveDashboard(
  dashrc: DashRc,
  serverTracks: TrackRow[],
): ResolvedDashboard {
  const meta = {
    id: dashrc.id,
    name: dashrc.name,
    description: dashrc.description,
    duration: dashrc.duration,
    fps: dashrc.fps,
  };

  const timelineBindings = dashrc.timeline ?? [];
  const trackerBindings = dashrc.tracker ?? [];

  const timelineTracks = timelineBindings.flatMap((b, i) => {
    const t = findTrack(serverTracks, b.path);
    if (!t) {
      console.warn(`[dashrc] timeline #${i}: no server track at "${b.path}"`);
      return [];
    }
    const Lane = LANES[b.lane];
    if (!Lane) {
      console.warn(`[dashrc] timeline #${i}: unknown lane "${b.lane}"`);
      return [];
    }
    const transformer = b.transformer
      ? buildTransformer(b.lane, b.transformer.name, b.transformer.params ?? {})
      : undefined;
    return [
      {
        // Disambiguate when the same path appears multiple times in the
        // same section by appending the index as `slot`.
        path: t.path,
        slot: `tl-${i}`,
        Lane: Lane as React.ComponentType<Record<string, unknown>>,
        src: t.src,
        data: t.data,
        transformer,
        viewProps: b.viewProps,
        name: b.name,
        height: b.height,
        color: b.color,
        icon: b.icon,
      },
    ];
  });

  const trackerTracks = trackerBindings.flatMap((b, i) => {
    const t = findTrack(serverTracks, b.path);
    if (!t) {
      console.warn(`[dashrc] tracker #${i}: no server track at "${b.path}"`);
      return [];
    }
    const View = VIEWS[b.view];
    if (!View) {
      console.warn(`[dashrc] tracker #${i}: unknown view "${b.view}"`);
      return [];
    }
    const transformer = b.transformer
      ? buildTransformer(b.view, b.transformer.name, b.transformer.params ?? {})
      : undefined;
    return [
      {
        path: t.path,
        slot: `tk-${i}`,
        View: View as React.ComponentType<Record<string, unknown>>,
        src: t.src,
        data: t.data,
        transformer,
        viewProps: b.viewProps,
        name: b.name,
        height: b.height,
        color: b.color,
        icon: b.icon,
      },
    ];
  });

  return {
    meta,
    timeline: { ...meta, tracks: timelineTracks },
    tracker: { ...meta, tracks: trackerTracks },
  };
}

function findTrack(tracks: TrackRow[], path: string): TrackRow | undefined {
  return tracks.find((s) => s.path === path);
}

function buildTransformer(
  componentName: string,
  factoryName: string,
  params: Record<string, unknown>,
): ((sample: unknown) => unknown) | undefined {
  const ns = (TRANSFORMERS as Record<string, Record<string, unknown>>)[componentName];
  if (!ns) {
    console.warn(`[dashrc] component "${componentName}" has no transformers registered`);
    return undefined;
  }
  const factory = ns[factoryName];
  if (typeof factory !== 'function') {
    console.warn(`[dashrc] component "${componentName}" has no transformer "${factoryName}"`);
    return undefined;
  }
  return (factory as (p: Record<string, unknown>) => (s: unknown) => unknown)(params);
}
