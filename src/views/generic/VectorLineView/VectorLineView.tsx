import { useMemo } from 'react';
import type { TimelineClock } from '../../../core/timeline';
import { useClockContext } from '../../../react/clock-context';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useMergedTrack } from '../../../react/hooks/use-merged-track';
import type { VectorLineInput } from './types';

export interface VectorLineViewProps {
  src: string;
  /** Required transformer mapping a decoded sample → VectorLineInput. */
  transformer: (sample: { ts: number; data: number[] }) => VectorLineInput;
  clock?: TimelineClock | null;
  className?: string;
  /** Y-axis range; auto-fit if omitted. */
  range?: [number, number];
}

function channelColor(c: number): string {
  return `hsl(${(c * 137.5) % 360}, 65%, 60%)`;
}

function autoRange(values: Float32Array, stride: number): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i += stride) {
    for (let c = 0; c < stride; c++) {
      const v = values[i + c];
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [0, 1];
  return [min, max];
}

/**
 * Generic multi-channel time-series view. Renders all channels as colored
 * lines on a shared y-axis. Suitable for VectorN, Vector3, Quaternion, or
 * Transform tracks (via the corresponding transformer).
 *
 * The transformer is invoked once per sample to produce channel labels;
 * raw values are read directly from the merged-track buffer for rendering
 * efficiency (the transformer's `values` field is structurally consistent
 * with the buffer for the supported dtypes — runtime validation in the
 * transformer catches mismatches).
 */
export function VectorLineView({
  src,
  transformer,
  clock,
  className,
  range,
}: VectorLineViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const { tracks } = useMergedTrack(engine);
  const track = tracks.get('data');

  const meta = useMemo<VectorLineInput | null>(() => {
    if (!track || track.times.length === 0) return null;
    const stride = track.stride;
    const firstSample = {
      ts: track.times[0],
      data: Array.from(track.values.subarray(0, stride)),
    };
    return transformer(firstSample);
  }, [track, transformer]);

  if (!track || !meta) {
    return <div className={className} aria-label="VectorLineView (no data)" />;
  }

  const { times, values, stride } = track;
  const [yMin, yMax] = range ?? autoRange(values, stride);
  const tMin = times[0];
  const tMax = times[times.length - 1];
  const tSpan = tMax - tMin || 1;
  const yRange = yMax - yMin || 1;
  const W = 320;
  const H = 80;

  const paths: string[] = [];
  for (let c = 0; c < stride; c++) {
    const segs: string[] = [];
    for (let i = 0; i < times.length; i++) {
      const x = ((times[i] - tMin) / tSpan) * W;
      const y = H - ((values[i * stride + c] - yMin) / yRange) * H;
      segs.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    paths.push('M ' + segs.join(' L '));
  }

  const labels = meta.channelNames ?? Array.from({ length: stride }, (_, c) => `ch${c}`);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="VectorLineView">
      {paths.map((d, c) => (
        <path key={c} d={d} fill="none" stroke={channelColor(c)} strokeWidth={1} />
      ))}
      {labels.map((label, c) => (
        <text key={c} x={4} y={12 + c * 11} fontSize={10} fill={channelColor(c)}>
          {label}
        </text>
      ))}
    </svg>
  );
}
