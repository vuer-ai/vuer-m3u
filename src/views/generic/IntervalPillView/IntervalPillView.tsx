import type { TimelineClock } from '../../../core/timeline';
import { useClockContext } from '../../../react/clock-context';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useSegment } from '../../../react/hooks/use-segment';
import type { IntervalPillInput } from './types';

export interface IntervalPillViewProps {
  src: string;
  /** Required transformer mapping a decoded sample → IntervalPillInput. */
  transformer: (
    sample: Record<string, unknown> & { ts: number; te: number },
  ) => IntervalPillInput;
  clock?: TimelineClock | null;
  className?: string;
  /** Default fill color when an interval omits its own. */
  defaultColor?: string;
}

/**
 * Generic duration-event view. Renders each interval as a pill on a
 * horizontal strip mapped to the current segment's time range.
 */
export function IntervalPillView({
  src,
  transformer,
  clock,
  className,
  defaultColor = 'rgba(80, 140, 255, 0.5)',
}: IntervalPillViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const segment = useSegment<Array<Record<string, unknown> & { ts: number; te: number }>>(engine);

  if (!segment || !segment.segment || !segment.data || segment.data.length === 0) {
    return <div className={className} aria-label="IntervalPillView (no data)" />;
  }

  const W = 320;
  const H = 24;
  const start = segment.segment.startTime;
  const end = segment.segment.endTime;
  const span = Math.max(1e-6, end - start);

  const intervals = segment.data.map(transformer);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="IntervalPillView">
      {intervals.map((iv, i) => {
        const x = ((iv.ts - start) / span) * W;
        const w = Math.max(2, ((iv.te - iv.ts) / span) * W);
        return (
          <g key={i}>
            <rect
              x={x}
              y={4}
              width={w}
              height={H - 8}
              rx={4}
              ry={4}
              fill={iv.color ?? defaultColor}
            >
              {iv.label ? <title>{iv.label}</title> : null}
            </rect>
            {iv.label && w > 24 ? (
              <text x={x + 4} y={H - 8} fontSize={10} fill="white">
                {iv.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
