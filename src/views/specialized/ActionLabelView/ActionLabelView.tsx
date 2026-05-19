import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useSegment } from '../../../react/hooks/use-segment';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import type { TimelineClock } from '../../../core/timeline';
import type { ActionLabelInput } from './types';

export interface ActionLabelViewProps {
  src: string;
  /** Required transformer mapping decoded Interval samples → ActionLabelInput. */
  transformer: (
    samples: Array<Record<string, unknown> & { ts: number; te: number }>,
  ) => ActionLabelInput;
  clock?: TimelineClock | null;
  className?: string;
  fps?: number;
}

const PALETTE = ['#f97316', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#eab308', '#ef4444'];
function colorForLabel(label: string): string {
  let h = 0;
  for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

/**
 * ActionLabelView — list + active-badge display of interval-event annotations.
 */
export function ActionLabelView({
  src,
  transformer,
  clock,
  className,
  fps = 10,
}: ActionLabelViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const segment = useSegment<Array<Record<string, unknown> & { ts: number; te: number }>>(
    engine,
    resolved,
  );
  const time = useClockValue(fps, resolved);

  const list = useMemo(() => {
    if (!segment?.data) return [];
    return transformer(segment.data).intervals;
  }, [segment, transformer]);

  const active = useMemo(() => list.filter((e) => time >= e.ts && time < e.te), [list, time]);

  return (
    <div className={`bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-xs font-mono ${className ?? ''}`}>
      <div className="px-3 py-1.5 flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 text-[10px]">
        <span className="text-zinc-600 dark:text-zinc-400">Actions @ {time.toFixed(2)}s</span>
        <span className="text-zinc-500">{list.length} events</span>
        {active.length > 0 && (
          <span className="ml-auto flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ background: colorForLabel(active[0].label) }} />
            <span>{active.map((e) => e.label).join(' · ')}</span>
          </span>
        )}
      </div>
      <ul className="px-3 pb-3 pt-2 space-y-0.5 max-h-40 overflow-auto">
        {list.length === 0 && <li className="text-zinc-500">no events</li>}
        {list.map((e, i) => {
          const isActive = time >= e.ts && time < e.te;
          return (
            <li
              key={i}
              className={`px-2 py-1 rounded flex items-center gap-2 ${
                isActive ? 'bg-zinc-100 dark:bg-zinc-800/80' : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <span className="w-1.5 h-4 rounded-sm" style={{ background: colorForLabel(e.label) }} />
              <span className="flex-1 truncate">{e.label}</span>
              <span className="tabular-nums text-zinc-500">
                {e.ts.toFixed(2)}–{e.te.toFixed(2)}s
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
