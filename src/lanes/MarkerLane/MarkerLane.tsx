import type { TimelineClock } from '../../core/timeline';
import { useClockContext } from '../../react/clock-context';
import { usePlaylist } from '../../react/hooks/use-playlist';
import { useSegment } from '../../react/hooks/use-segment';
import type { MarkerLaneInput } from './types';

export interface MarkerLaneProps {
  src: string;
  /** Required transformer mapping each decoded event sample → MarkerLaneInput. */
  transformer: (sample: Record<string, unknown> & { ts: number }) => MarkerLaneInput;
  clock?: TimelineClock | null;
  className?: string;
  defaultColor?: string;
  timeRange?: [number, number];
}

/**
 * MarkerLane — compact event-strip with one dot per event mapped to the
 * full segment time axis. For full-panel display use `EventDotView`.
 */
export function MarkerLane({
  src,
  transformer,
  clock,
  className,
  defaultColor = 'currentColor',
  timeRange,
}: MarkerLaneProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const segment = useSegment<Array<Record<string, unknown> & { ts: number }>>(engine, resolved);

  if (!segment?.segment || !segment.data || segment.data.length === 0) {
    return <div className={className} aria-label="MarkerLane (no data)" />;
  }

  const [tMin, tMax] = timeRange ?? [segment.segment.startTime, segment.segment.endTime];
  const tSpan = Math.max(1e-6, tMax - tMin);
  const events = segment.data.map(transformer);
  const W = 1000;
  const H = 24;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label="MarkerLane"
      style={{ width: '100%', height: '100%' }}
    >
      <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="currentColor" strokeOpacity={0.2} vectorEffect="non-scaling-stroke" />
      {events.map((e, i) => {
        if (e.ts < tMin || e.ts > tMax) return null;
        const x = ((e.ts - tMin) / tSpan) * W;
        return (
          <circle key={i} cx={x} cy={H / 2} r={3} fill={e.color ?? defaultColor}>
            {e.label ? <title>{e.label}</title> : null}
          </circle>
        );
      })}
    </svg>
  );
}
