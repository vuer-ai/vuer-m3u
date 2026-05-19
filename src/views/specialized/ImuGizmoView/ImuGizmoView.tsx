import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useMergedTrack } from '../../../react/hooks/use-merged-track';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import { findBracket } from '../../../core/find-bracket';
import type { TimelineClock } from '../../../core/timeline';
import type { ImuInput } from '../ImuChartView/types';

export interface ImuGizmoViewProps {
  src: string;
  /** Required transformer mapping a decoded sample → ImuInput. Reuses
   *  ImuChartTransformers (same input schema). */
  transformer: (sample: { ts: number; data: number[] }) => ImuInput;
  clock?: TimelineClock | null;
  className?: string;
  fps?: number;
}

/**
 * ImuGizmoView — qualitative attitude indicator. Renders a horizon line
 * tilted by the gravity vector projection, plus a yaw-rate dot.
 */
export function ImuGizmoView({
  src,
  transformer,
  clock,
  className,
  fps = 30,
}: ImuGizmoViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const { tracks } = useMergedTrack(engine, resolved);
  const time = useClockValue(fps, resolved);
  const track = tracks.get('data');

  const current = useMemo<ImuInput | null>(() => {
    if (!track || track.times.length === 0 || track.stride !== 6) return null;
    const [idx] = findBracket(track.times, time, 0);
    return transformer({
      ts: track.times[idx],
      data: Array.from(track.values.subarray(idx * 6, idx * 6 + 6)),
    });
  }, [track, time, transformer]);

  if (!current) return <div className={className} aria-label="ImuGizmoView (no data)" />;

  // Roll/pitch from accel (rough): assume gravity ≈ |g|, infer tilt.
  const [ax, ay, az] = current.accel;
  const roll = Math.atan2(ay, az) * 57.2958;
  const pitch = Math.atan2(-ax, Math.hypot(ay, az)) * 57.2958;
  const yawRate = current.gyro[2];

  return (
    <svg viewBox="-100 -100 200 200" className={className} role="img" aria-label="ImuGizmoView">
      <circle r={90} fill="none" stroke="currentColor" strokeOpacity={0.3} />
      <g transform={`rotate(${-roll}) translate(0 ${pitch * 0.6})`}>
        <rect x={-100} y={0} width={200} height={100} fill="#a16207" opacity={0.2} />
        <rect x={-100} y={-100} width={200} height={100} fill="#3b82f6" opacity={0.2} />
        <line x1={-90} y1={0} x2={90} y2={0} stroke="currentColor" strokeWidth={2} />
      </g>
      <circle cx={yawRate * 50} cy={-80} r={4} fill="#fbbf24" />
      <text x={-90} y={-80} fontSize={9} fill="currentColor">yaw rate</text>
      <text x={-90} y={92} fontSize={9} fill="currentColor">
        roll {roll.toFixed(0)}° · pitch {pitch.toFixed(0)}°
      </text>
    </svg>
  );
}
