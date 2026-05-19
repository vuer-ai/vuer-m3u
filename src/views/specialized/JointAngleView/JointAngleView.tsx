import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useMergedTrack } from '../../../react/hooks/use-merged-track';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import { findBracket } from '../../../core/find-bracket';
import type { TimelineClock } from '../../../core/timeline';
import type { JointAngleInput } from './types';

export interface JointAngleViewProps {
  src: string;
  /** Required transformer mapping a decoded sample → JointAngleInput. */
  transformer: (sample: { ts: number; data: number[] }) => JointAngleInput;
  clock?: TimelineClock | null;
  className?: string;
  fps?: number;
}

/**
 * JointAngleView — minimal stick figure + per-joint readout.
 *
 * v1: renders a horizontal segmented arm where each segment's angle is the
 * cumulative joint angle. Suitable for planar (or planar-projected) arms.
 */
export function JointAngleView({
  src,
  transformer,
  clock,
  className,
  fps = 30,
}: JointAngleViewProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const { tracks } = useMergedTrack(engine, resolved);
  const time = useClockValue(fps, resolved);
  const track = tracks.get('data');

  const current = useMemo<JointAngleInput | null>(() => {
    if (!track || track.times.length === 0) return null;
    const [idx] = findBracket(track.times, time, 0);
    const stride = track.stride;
    return transformer({
      ts: track.times[idx],
      data: Array.from(track.values.subarray(idx * stride, (idx + 1) * stride)),
    });
  }, [track, time, transformer]);

  if (!current) return <div className={className} aria-label="JointAngleView (no data)" />;

  const segLen = 30;
  const W = 320;
  const H = 220;
  let x = W / 2 - (segLen * current.angles.length) / 2;
  let y = H / 2;
  let theta = 0;
  const segments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (const a of current.angles) {
    theta += a;
    const x2 = x + segLen * Math.cos(theta);
    const y2 = y + segLen * Math.sin(theta);
    segments.push({ x1: x, y1: y, x2, y2 });
    x = x2;
    y = y2;
  }

  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="JointAngleView">
        {segments.map((s, i) => (
          <g key={i}>
            <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="currentColor" strokeWidth={3} />
            <circle cx={s.x1} cy={s.y1} r={4} fill="currentColor" />
          </g>
        ))}
      </svg>
      <ul className="text-[11px] font-mono space-y-0.5 px-2 pb-2">
        {current.angles.map((a, i) => (
          <li key={i} className="flex justify-between">
            <span>{current.names?.[i] ?? `j${i}`}</span>
            <span className="tabular-nums">{a.toFixed(3)} rad</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
