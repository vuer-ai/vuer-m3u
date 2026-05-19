import { useMemo } from 'react';
import type { TimelineClock } from '../../../core/timeline';
import { useClockContext } from '../../../react/clock-context';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useMergedTrack } from '../../../react/hooks/use-merged-track';
import { findBracket } from '../../../core/find-bracket';
import type { ScalarLineInput } from './types';

export interface ScalarLineViewProps {
  /** m3u8 URL or inline data via custom hook composition. */
  src: string;
  /** Required transformer mapping a decoded sample → ScalarLineInput. */
  transformer: (sample: { ts: number; data: number }) => ScalarLineInput;
  clock?: TimelineClock | null;
  className?: string;
  /** Y-axis range; auto-fit if omitted. */
  range?: [number, number];
  /** React render rate. */
  fps?: number;
}

/**
 * Generic single-channel time-series view. Renders the current value as a
 * horizontal sparkline (SVG); reads the merged-track values directly so
 * the transformer is invoked at sample-time, not on every frame.
 */
export function ScalarLineView({
  src,
  transformer,
  clock,
  className,
  range,
  fps = 30,
}: ScalarLineViewProps) {
  const resolved = useClockContext(clock);
  const time = useClockValue(fps, resolved);
  const { engine } = usePlaylist({ url: src }, resolved);
  const { tracks } = useMergedTrack(engine);
  const track = tracks.get('data');

  const points = useMemo(() => {
    if (!track) return null;
    const { times, values, stride } = track;
    if (stride !== 1 || times.length === 0) return null;
    return { times, values };
  }, [track]);

  if (!points) return <div className={className} aria-label="ScalarLineView (no data)" />;

  const [yMin, yMax] = range ?? autoRange(points.values);
  const tMin = points.times[0];
  const tMax = points.times[points.times.length - 1];
  const tSpan = tMax - tMin || 1;
  const yRange = yMax - yMin || 1;

  const W = 320;
  const H = 80;
  const path =
    'M ' +
    Array.from(points.times, (t, i) => {
      const x = ((t - tMin) / tSpan) * W;
      const y = H - ((points.values[i] - yMin) / yRange) * H;
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' L ');

  // Use transformer to project the current sample for the readout.
  const idx = findBracket(points.times, time, 0)[0];
  const current = transformer({ ts: points.times[idx], data: points.values[idx] });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="ScalarLineView">
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1} />
      <text x={4} y={14} fontSize={11} fill="currentColor">
        {current.value.toFixed(3)}
      </text>
    </svg>
  );
}

function autoRange(values: Float32Array): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [0, 1];
  return [min, max];
}
