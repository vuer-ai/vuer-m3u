import type { ResolvedTrack, GroupOverride } from './types/container';

/**
 * Tree utilities for path-based hierarchy.
 *
 * Tracks carry a `path` like `"robot/joint_angles"`; groups are synthesized
 * client-side from the `/`-separated prefixes. `TimelineContainerConfig.groups`
 * supplies optional per-prefix styling (name override, icon, color, initial
 * expanded state).
 *
 * A row is visible iff:
 *   - all ancestor prefixes are expanded (not in `collapsed`)
 *   - either the filter is empty, or the row itself matches, or a descendant
 *     matches (ancestors stay visible so the match can be reached), or an
 *     ancestor matches (descendants stay visible under a matching ancestor).
 */

export interface TreeTrackRow {
  kind: 'track';
  /** Stable identifier — equal to `track.path` (paths are unique within a config). */
  id: string;
  track: ResolvedTrack;
  depth: number;
  hasChildren: false;
  isLast: boolean;
  ancestorIsLast: boolean[];
}

export interface TreeGroupRow {
  kind: 'group';
  /** Path prefix — e.g. `"robot/arm"`. Also the `id` used for hide/collapse state. */
  id: string;
  path: string;
  /** Resolved label — `groups[prefix].name` if supplied, else path leaf. */
  name: string;
  config: GroupOverride;
  depth: number;
  hasChildren: boolean;
  isLast: boolean;
  ancestorIsLast: boolean[];
}

export type TreeRow = TreeTrackRow | TreeGroupRow;

interface PrefixInfo {
  path: string;
  childPaths: string[];
}

function buildStructure(tracks: readonly ResolvedTrack[]): {
  prefixes: Map<string, PrefixInfo>;
  rootChildPaths: string[];
} {
  const prefixes = new Map<string, PrefixInfo>();
  const rootSeen = new Set<string>();
  const rootChildPaths: string[] = [];

  const pushRoot = (p: string) => {
    if (!rootSeen.has(p)) {
      rootSeen.add(p);
      rootChildPaths.push(p);
    }
  };

  for (const t of tracks) {
    const segs = t.path.split('/');
    if (segs.length === 1) {
      pushRoot(t.path);
      continue;
    }
    let parentPath = '';
    let acc = '';
    for (let j = 0; j < segs.length - 1; j++) {
      acc = acc ? `${acc}/${segs[j]}` : segs[j];
      if (!prefixes.has(acc)) {
        prefixes.set(acc, { path: acc, childPaths: [] });
        if (parentPath) {
          prefixes.get(parentPath)!.childPaths.push(acc);
        } else {
          pushRoot(acc);
        }
      }
      parentPath = acc;
    }
    prefixes.get(parentPath)!.childPaths.push(t.path);
  }

  return { prefixes, rootChildPaths };
}

export function flattenTree(
  tracks: readonly ResolvedTrack[],
  options: {
    collapsed?: ReadonlySet<string>;
    groups?: Record<string, GroupOverride>;
    filter?: string;
    caseSensitive?: boolean;
    regex?: boolean;
  } = {},
): TreeRow[] {
  const collapsed = options.collapsed ?? new Set<string>();
  const groupsCfg = options.groups;
  const rawFilter = options.filter?.trim() ?? '';
  const { prefixes, rootChildPaths } = buildStructure(tracks);

  const byPath = new Map<string, ResolvedTrack>();
  for (const t of tracks) byPath.set(t.path, t);

  const matchSet = rawFilter
    ? computeMatchSet(
        tracks,
        prefixes,
        groupsCfg,
        rawFilter,
        options.caseSensitive ?? false,
        options.regex ?? false,
      )
    : null;

  const rows: TreeRow[] = [];

  const walk = (
    childPaths: readonly string[],
    depth: number,
    ancestorIsLast: boolean[],
  ) => {
    const kept = matchSet ? childPaths.filter((p) => matchSet.has(p)) : childPaths;
    for (let i = 0; i < kept.length; i++) {
      const path = kept[i];
      const isLast = i === kept.length - 1;
      const track = byPath.get(path);
      if (track) {
        rows.push({
          kind: 'track',
          id: track.path,
          track,
          depth,
          hasChildren: false,
          isLast,
          ancestorIsLast,
        });
        continue;
      }
      const pi = prefixes.get(path);
      if (!pi) continue;
      const cfg = groupsCfg?.[path] ?? {};
      const leaf = path.split('/').pop() ?? path;
      const hasChildren = pi.childPaths.length > 0;
      rows.push({
        kind: 'group',
        id: path,
        path,
        name: cfg.name ?? leaf,
        config: cfg,
        depth,
        hasChildren,
        isLast,
        ancestorIsLast,
      });
      const shouldDescend = matchSet ? true : !collapsed.has(path);
      if (hasChildren && shouldDescend) {
        walk(pi.childPaths, depth + 1, [...ancestorIsLast, isLast]);
      }
    }
  };

  walk(rootChildPaths, 0, []);
  return rows;
}

function computeMatchSet(
  tracks: readonly ResolvedTrack[],
  prefixes: ReadonlyMap<string, PrefixInfo>,
  groups: Readonly<Record<string, GroupOverride>> | undefined,
  filter: string,
  caseSensitive: boolean,
  regex: boolean,
): Set<string> {
  let matches: (label: string) => boolean;
  if (regex) {
    let re: RegExp | null = null;
    try {
      re = new RegExp(filter, caseSensitive ? '' : 'i');
    } catch {
      re = null;
    }
    matches = (label) => !!re && re.test(label);
  } else {
    const needle = caseSensitive ? filter : filter.toLowerCase();
    matches = (label) =>
      caseSensitive ? label.includes(needle) : label.toLowerCase().includes(needle);
  }

  const set = new Set<string>();

  for (const t of tracks) {
    const leaf = t.path.split('/').pop() ?? t.path;
    const label = t.name ?? leaf;
    if (matches(label)) set.add(t.path);
  }
  for (const [prefix] of prefixes) {
    const cfg = groups?.[prefix];
    const leaf = prefix.split('/').pop() ?? prefix;
    const label = cfg?.name ?? leaf;
    if (matches(label)) set.add(prefix);
  }
  for (const p of [...set]) {
    const segs = p.split('/');
    let acc = '';
    for (let i = 0; i < segs.length - 1; i++) {
      acc = acc ? `${acc}/${segs[i]}` : segs[i];
      set.add(acc);
    }
  }
  const allPaths: string[] = [];
  for (const t of tracks) allPaths.push(t.path);
  for (const [prefix] of prefixes) allPaths.push(prefix);
  for (const p of [...set]) {
    for (const cand of allPaths) {
      if (cand !== p && cand.startsWith(`${p}/`)) set.add(cand);
    }
  }

  return set;
}

export function hiddenInheritance(
  tracks: readonly ResolvedTrack[],
  hidden: ReadonlySet<string>,
): Map<string, boolean> {
  const map = new Map<string, boolean>();
  for (const t of tracks) {
    if (hidden.has(t.path)) {
      map.set(t.path, true);
      continue;
    }
    const segs = t.path.split('/');
    let acc = '';
    let inherited = false;
    for (let i = 0; i < segs.length - 1; i++) {
      acc = acc ? `${acc}/${segs[i]}` : segs[i];
      if (hidden.has(acc)) {
        inherited = true;
        break;
      }
    }
    map.set(t.path, inherited);
  }
  return map;
}

export function initialCollapsed(
  groups?: Record<string, GroupOverride>,
): Set<string> {
  const set = new Set<string>();
  if (!groups) return set;
  for (const [prefix, cfg] of Object.entries(groups)) {
    if (cfg.expanded === false) set.add(prefix);
  }
  return set;
}
