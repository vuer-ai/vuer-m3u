import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useSegment } from '../../../react/hooks/use-segment';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import type { TimelineClock } from '../../../core/timeline';
import type { SubtitleInput } from './types';

export interface SubtitleViewProps {
  src: string;
  /** Required transformer mapping decoded Interval samples → SubtitleInput. */
  transformer: (
    samples: Array<Record<string, unknown> & { ts: number; te: number }>,
  ) => SubtitleInput;
  clock?: TimelineClock | null;
  className?: string;
}

/**
 * SubtitleView — displays the cue whose `[ts, te)` contains the current time.
 * Expects Interval-shaped JSONL segments transformed into a cue list.
 */
export function SubtitleView({ src, transformer, clock, className }: SubtitleViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const segment = useSegment<Array<Record<string, unknown> & { ts: number; te: number }>>(
    engine,
    resolved,
  );
  const time = useClockValue(10, resolved);

  const cues = useMemo(() => {
    if (!segment?.data) return [];
    return transformer(segment.data).cues;
  }, [segment, transformer]);

  const active = useMemo(
    () => cues.find((c) => time >= c.ts && time < c.te),
    [cues, time],
  );

  return (
    <div className={`flex items-center justify-center ${className ?? ''}`}>
      {active ? (
        <div className="bg-white/85 dark:bg-black/80 border border-zinc-200 dark:border-transparent px-4 py-2 rounded-lg">
          <p className="text-zinc-900 dark:text-white text-center text-lg">{active.text}</p>
        </div>
      ) : (
        <div className="text-zinc-500 dark:text-zinc-500 text-sm">No subtitle</div>
      )}
    </div>
  );
}
