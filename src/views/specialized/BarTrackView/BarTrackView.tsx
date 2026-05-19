import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useMergedTrack } from '../../../react/hooks/use-merged-track';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import { findBracket } from '../../../core/find-bracket';
import type { TimelineClock } from '../../../core/timeline';
import type { BarTrackInput } from './types';

export interface BarTrackViewProps {
  src: string;
  /** Required transformer mapping a decoded sample → BarTrackInput. */
  transformer: (
    sample: { ts: number; data: number | number[] },
  ) => BarTrackInput;
  clock?: TimelineClock | null;
  className?: string;
  range?: [number, number];
  fps?: number;
}

/**
 * BarTrackView — instant-state horizontal bar chart.
 */
export function BarTrackView({
  src,
  transformer,
  clock,
  className,
  range,
  fps = 30,
}: BarTrackViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const { tracks } = useMergedTrack(engine, resolved);
  const time = useClockValue(fps, resolved);
  const track = tracks.get('data');

  const current = useMemo<BarTrackInput | null>(() => {
    if (!track || track.times.length === 0) return null;
    const [idx] = findBracket(track.times, time, 0);
    const stride = track.stride;
    const data =
      stride === 1
        ? track.values[idx]
        : Array.from(track.values.subarray(idx * stride, (idx + 1) * stride));
    return transformer({ ts: track.times[idx], data });
  }, [track, time, transformer]);

  if (!current) return <div className={className} aria-label="BarTrackView (no data)" />;

  const N = current.values.length;
  const W = 320;
  const H = Math.max(40, N * 12);
  const [yMin, yMax] = range ?? autoRange(current.values);
  const yRange = yMax - yMin || 1;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="BarTrackView">
      {current.values.map((v, c) => {
        const y = c * 12 + 2;
        const w = ((v - yMin) / yRange) * (W - 60);
        const label = current.channelNames?.[c] ?? `ch${c}`;
        return (
          <g key={c}>
            <text x={4} y={y + 9} fontSize={10} fill="currentColor">
              {label}
            </text>
            <rect x={50} y={y} width={Math.max(0, w)} height={9} fill={`hsl(${(c * 137.5) % 360},65%,60%)`} />
            <text x={W - 4} y={y + 9} fontSize={10} fill="currentColor" textAnchor="end">
              {v.toFixed(2)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function autoRange(values: number[]): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [0, 1];
  return [min, max];
}
