import type { TimelineClock } from '../../../core/timeline';
import { useClockContext } from '../../../react/clock-context';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useSegment } from '../../../react/hooks/use-segment';
import type { EventDotInput } from './types';

export interface EventDotViewProps {
  src: string;
  /** Required transformer mapping a decoded sample → EventDotInput. */
  transformer: (sample: Record<string, unknown> & { ts: number }) => EventDotInput;
  clock?: TimelineClock | null;
  className?: string;
  /** Default color when an event omits its own. */
  defaultColor?: string;
}

/**
 * Generic instant-event view. Renders one dot per event on a horizontal
 * strip mapped to the current segment's time range.
 */
export function EventDotView({
  src,
  transformer,
  clock,
  className,
  defaultColor = 'currentColor',
}: EventDotViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const segment = useSegment<Array<Record<string, unknown> & { ts: number }>>(engine);

  if (!segment || !segment.segment || !segment.data || segment.data.length === 0) {
    return <div className={className} aria-label="EventDotView (no data)" />;
  }

  const W = 320;
  const H = 24;
  const start = segment.segment.startTime;
  const end = segment.segment.endTime;
  const span = Math.max(1e-6, end - start);

  const events = segment.data.map(transformer);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="EventDotView">
      <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="currentColor" strokeOpacity={0.2} />
      {events.map((e, i) => {
        const x = ((e.ts - start) / span) * W;
        return (
          <circle
            key={i}
            cx={x}
            cy={H / 2}
            r={3}
            fill={e.color ?? defaultColor}
          >
            {e.label ? <title>{e.label}</title> : null}
          </circle>
        );
      })}
    </svg>
  );
}
