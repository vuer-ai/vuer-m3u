import { createElement } from 'react';
import type React from 'react';
import type { TreeRow } from './tree';
import type { ResolvedTrack } from './types/container';
import { PlaceholderLane } from './lanes/PlaceholderLane';

export interface LaneRowsProps {
  rows: readonly TreeRow[];
  rowLayout: ReadonlyArray<{ y: number; h: number }>;
  visibleRange: readonly [number, number];
  totalHeight: number;
  hiddenDirect: ReadonlySet<string>;
  hiddenInherited: ReadonlyMap<string, boolean>;
  hovered: string | null;
  onHover(id: string | null): void;
  onContextMenu?: (track: ResolvedTrack, e: React.MouseEvent) => void;
}

/**
 * Build the props passed to a Lane component. Lanes accept the same shape
 * as views: `src` / `data` / `transformer` plus user-supplied `viewProps`.
 */
function laneProps(t: ResolvedTrack): Record<string, unknown> {
  const leaf = t.path.split('/').pop() ?? t.path;
  const props: Record<string, unknown> = {
    name: t.name ?? leaf,
    path: t.path,
    color: t.color,
    icon: t.icon,
    ...(t.viewProps ?? {}),
  };
  if (t.src !== undefined) props.src = t.src;
  if (t.data !== undefined) props.data = t.data;
  if (t.transformer !== undefined) props.transformer = t.transformer;
  return props;
}

/**
 * Virtualized right-side rows. Only rows inside `visibleRange` are rendered;
 * off-screen lanes are unmounted. Group rows have no lane body — the
 * tree-side header carries the visual weight.
 *
 * Each track row renders `track.Lane` (or falls back to `track.View`, then
 * to a placeholder). No string lookup; the component reference is already
 * resolved by the application before the config reaches the container.
 */
export function LaneRows({
  rows,
  rowLayout,
  visibleRange,
  totalHeight,
  hiddenDirect,
  hiddenInherited,
  hovered,
  onHover,
  onContextMenu,
}: LaneRowsProps) {
  const [first, last] = visibleRange;
  return (
    <div style={{ height: totalHeight, position: 'relative' }}>
      {rows.slice(first, last + 1).map((r, i) => {
        const idx = first + i;
        const layout = rowLayout[idx];
        if (!layout) return null;

        const isGroup = r.kind === 'group';
        const hiddenRow =
          hiddenDirect.has(r.id) || (hiddenInherited.get(r.id) ?? false);
        const hoveredRow = hovered === r.id;

        let body: React.ReactNode = null;
        if (r.kind === 'track') {
          const Component = r.track.Lane ?? r.track.View;
          body = Component
            ? createElement(Component, laneProps(r.track))
            : <PlaceholderLane track={r.track} />;
        }

        return (
          <div
            key={r.id}
            className={laneRowClass(isGroup, hoveredRow, hiddenRow)}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: layout.y,
              height: layout.h,
              overflow: 'hidden',
            }}
            onMouseEnter={() => onHover(r.id)}
            onMouseLeave={() => onHover(null)}
            onContextMenu={
              onContextMenu && r.kind === 'track'
                ? (e) => {
                    e.preventDefault();
                    onContextMenu(r.track, e);
                  }
                : undefined
            }
          >
            <div className="relative h-full">{body}</div>
          </div>
        );
      })}
    </div>
  );
}

function laneRowClass(
  isGroup: boolean,
  hovered: boolean,
  hidden: boolean,
): string {
  let cls = 'transition-colors';
  if (isGroup) {
    cls += ' bg-zinc-50/80 dark:bg-zinc-900/30';
  } else if (hovered) {
    cls += ' bg-zinc-50/60 dark:bg-zinc-900/30';
  }
  if (hidden) cls += ' opacity-30 saturate-50';
  return cls;
}
