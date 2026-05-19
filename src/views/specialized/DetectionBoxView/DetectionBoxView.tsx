import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useSegment } from '../../../react/hooks/use-segment';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import type { TimelineClock } from '../../../core/timeline';
import type { DetectionBoxInput } from './types';

export interface DetectionBoxViewProps {
  src: string;
  /** Required transformer mapping decoded Interval samples → DetectionBoxInput. */
  transformer: (
    samples: Array<Record<string, unknown> & { ts: number; te: number }>,
  ) => DetectionBoxInput;
  clock?: TimelineClock | null;
  className?: string;
  /** Image dimensions for overlay coordinate scaling (defaults [640, 480]). */
  imageSize?: [number, number];
}

/**
 * DetectionBoxView — renders 2D bounding boxes valid at the current time.
 * Coordinate convention: bbox `[x, y, w, h]` in pixel units of the source image.
 */
export function DetectionBoxView({
  src,
  transformer,
  clock,
  className,
  imageSize = [640, 480],
}: DetectionBoxViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const segment = useSegment<Array<Record<string, unknown> & { ts: number; te: number }>>(
    engine,
    resolved,
  );
  const time = useClockValue(15, resolved);

  const boxes = useMemo(() => {
    if (!segment?.data) return [];
    return transformer(segment.data).boxes.filter((b) => time >= b.ts && time < b.te);
  }, [segment, transformer, time]);

  const [W, H] = imageSize;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="DetectionBoxView">
      {boxes.map((b, i) => (
        <g key={i}>
          <rect
            x={b.bbox[0]}
            y={b.bbox[1]}
            width={b.bbox[2]}
            height={b.bbox[3]}
            fill="none"
            stroke="#22d3ee"
            strokeWidth={2}
          />
          {b.label ? (
            <text x={b.bbox[0] + 4} y={b.bbox[1] + 14} fontSize={12} fill="#22d3ee">
              {b.label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}
