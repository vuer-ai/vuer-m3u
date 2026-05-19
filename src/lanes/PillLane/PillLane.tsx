import type { TimelineClock } from '../../core/timeline';
import { useClockContext } from '../../react/clock-context';
import { usePlaylist } from '../../react/hooks/use-playlist';
import { useSegment } from '../../react/hooks/use-segment';
import type { PillLaneInput } from './types';

export interface PillLaneProps {
  src: string;
  /** Required transformer mapping each decoded interval sample → PillLaneInput. */
  transformer: (
    sample: Record<string, unknown> & { ts: number; te: number },
  ) => PillLaneInput;
  clock?: TimelineClock | null;
  className?: string;
  defaultColor?: string;
  timeRange?: [number, number];
}

/**
 * PillLane — compact interval-strip with each interval rendered as a pill
 * positioned across `[ts, te]` of the segment time axis. For full-panel
 * display use `IntervalPillView`.
 */
export function PillLane({
  src,
  transformer,
  clock,
  className,
  defaultColor = 'rgba(80, 140, 255, 0.5)',
  timeRange,
}: PillLaneProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const segment = useSegment<Array<Record<string, unknown> & { ts: number; te: number }>>(
    engine,
    resolved,
  );

  if (!segment?.segment || !segment.data || segment.data.length === 0) {
    return <div className={className} aria-label="PillLane (no data)" />;
  }

  const [tMin, tMax] = timeRange ?? [segment.segment.startTime, segment.segment.endTime];
  const tSpan = Math.max(1e-6, tMax - tMin);
  const intervals = segment.data.map(transformer);
  const W = 1000;
  const H = 24;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label="PillLane"
      style={{ width: '100%', height: '100%' }}
    >
      {intervals.map((iv, i) => {
        if (iv.te < tMin || iv.ts > tMax) return null;
        const x = ((iv.ts - tMin) / tSpan) * W;
        const w = Math.max(2, ((iv.te - iv.ts) / tSpan) * W);
        return (
          <g key={i}>
            <rect x={x} y={4} width={w} height={H - 8} rx={3} fill={iv.color ?? defaultColor}>
              {iv.label ? <title>{iv.label}</title> : null}
            </rect>
            {iv.label && w > 24 ? (
              <text x={x + 4} y={H - 9} fontSize={10} fill="white">
                {iv.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
