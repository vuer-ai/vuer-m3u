import { useMemo } from 'react';
import type { TimelineClock } from '../../core/timeline';
import { useClockContext } from '../../react/clock-context';
import { usePlaylist } from '../../react/hooks/use-playlist';
import { useMergedTrack } from '../../react/hooks/use-merged-track';
import type { LineChartLaneInput } from './types';

export interface LineChartLaneProps {
  src: string;
  /** Required transformer mapping a decoded sample → LineChartLaneInput. */
  transformer: (sample: { ts: number; data: number | number[] }) => LineChartLaneInput;
  clock?: TimelineClock | null;
  className?: string;
  /** Y-axis range; auto-fit if omitted. */
  range?: [number, number];
  /** Visible time window (defaults to track's full extent). */
  timeRange?: [number, number];
}

/**
 * LineChartLane — compact horizontal multi-channel polyline strip for
 * timeline rows. Maps the full track time axis to width; suitable for thin
 * rows in `<TimelineContainer>`. For full-panel display use
 * `VectorLineView` (same transformers, different layout).
 */
export function LineChartLane({
  src,
  transformer,
  clock,
  className,
  range,
  timeRange,
}: LineChartLaneProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const { tracks } = useMergedTrack(engine, resolved);
  const track = tracks.get('data');

  const meta = useMemo<LineChartLaneInput | null>(() => {
    if (!track || track.times.length === 0) return null;
    const stride = track.stride;
    const first = stride === 1
      ? track.values[0]
      : Array.from(track.values.subarray(0, stride));
    return transformer({ ts: track.times[0], data: first });
  }, [track, transformer]);

  if (!track || !meta) {
    return <div className={className} aria-label="LineChartLane (no data)" />;
  }

  const { times, values, stride } = track;
  const [yMin, yMax] = range ?? autoRange(values, stride);
  const [tMin, tMax] = timeRange ?? [times[0], times[times.length - 1]];
  const tSpan = Math.max(1e-6, tMax - tMin);
  const yRange = yMax - yMin || 1;
  const W = 1000;
  const H = 40;

  const paths: string[] = [];
  for (let c = 0; c < stride; c++) {
    const segs: string[] = [];
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      if (t < tMin || t > tMax) continue;
      const x = ((t - tMin) / tSpan) * W;
      const y = H - ((values[i * stride + c] - yMin) / yRange) * H;
      segs.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    if (segs.length > 0) paths.push('M ' + segs.join(' L '));
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label="LineChartLane"
      style={{ width: '100%', height: '100%' }}
    >
      {paths.map((d, c) => (
        <path key={c} d={d} fill="none" stroke={channelColor(c)} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

function channelColor(c: number): string {
  return `hsl(${(c * 137.5) % 360}, 65%, 60%)`;
}

function autoRange(values: Float32Array, stride: number): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  void stride;
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [0, 1];
  return [min, max];
}
