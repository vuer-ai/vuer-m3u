import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useMergedTrack } from '../../../react/hooks/use-merged-track';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import { findBracket } from '../../../core/find-bracket';
import type { TimelineClock } from '../../../core/timeline';
import type { UrdfRobotInput } from './types';

export interface UrdfRobotProps {
  src: string;
  /** Required transformer mapping a decoded sample → UrdfRobotInput. */
  transformer: (sample: { ts: number; data: number[] }) => UrdfRobotInput;
  /** App-supplied renderer that consumes the angle map + URDF handle.
   *  vuer-m3u does not ship a 3D URDF renderer; integrate with @vuer-ai/vuer
   *  or three.js at the application layer. */
  render: (input: UrdfRobotInput) => React.ReactNode;
  clock?: TimelineClock | null;
  className?: string;
  fps?: number;
}

/**
 * UrdfRobot — adapter that turns a VectorN track into a per-frame
 * `{angles, urdf}` input and delegates 3D rendering to the application via
 * the `render` prop. This view does not pull in three.js or @vuer-ai/vuer
 * to avoid forcing a 3D dep on consumers who only want timeline charts.
 */
export function UrdfRobot({
  src,
  transformer,
  render,
  clock,
  className,
  fps = 30,
}: UrdfRobotProps) {
  const resolved = useClockContext(clock);
  const { engine } = usePlaylist({ url: src }, resolved);
  const { tracks } = useMergedTrack(engine, resolved);
  const time = useClockValue(fps, resolved);
  const track = tracks.get('data');

  const current = useMemo<UrdfRobotInput | null>(() => {
    if (!track || track.times.length === 0) return null;
    const [idx] = findBracket(track.times, time, 0);
    const stride = track.stride;
    return transformer({
      ts: track.times[idx],
      data: Array.from(track.values.subarray(idx * stride, (idx + 1) * stride)),
    });
  }, [track, time, transformer]);

  return <div className={className}>{current ? render(current) : null}</div>;
}
