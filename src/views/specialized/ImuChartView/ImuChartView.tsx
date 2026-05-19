import { useMemo } from 'react';
import { usePlaylist } from '../../../react/hooks/use-playlist';
import { useMergedTrack } from '../../../react/hooks/use-merged-track';
import { useClockValue } from '../../../react/hooks/use-clock-value';
import { useClockContext } from '../../../react/clock-context';
import { findBracket } from '../../../core/find-bracket';
import type { TimelineClock } from '../../../core/timeline';
import type { ImuInput } from './types';

export interface ImuChartViewProps {
  src: string;
  /** Required transformer mapping a decoded sample → ImuInput. */
  transformer: (sample: { ts: number; data: number[] }) => ImuInput;
  clock?: TimelineClock | null;
  className?: string;
  /** Y-axis half-scale for accel (m/s²). */
  accelRange?: number;
  /** Y-axis half-scale for gyro (rad/s). */
  gyroRange?: number;
  fps?: number;
}

/**
 * ImuChartView — split accel/gyro readout panels.
 */
export function ImuChartView({
  src,
  transformer,
  clock,
  className,
  accelRange = 12,
  gyroRange = 1.5,
  fps = 30,
}: ImuChartViewProps) {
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

  if (!current) return <div className={className} aria-label="ImuChartView (no data)" />;

  return (
    <div className={`text-xs font-mono ${className ?? ''}`}>
      <Panel title="accel (m/s²)" values={current.accel} labels={['ax', 'ay', 'az']} range={accelRange} colors={['#ef4444', '#22c55e', '#3b82f6']} />
      <Panel title="gyro (rad/s)" values={current.gyro} labels={['gx', 'gy', 'gz']} range={gyroRange} colors={['#f97316', '#14b8a6', '#a855f7']} />
    </div>
  );
}

function Panel({
  title, values, labels, range, colors,
}: {
  title: string;
  values: [number, number, number];
  labels: [string, string, string];
  range: number;
  colors: [string, string, string];
}) {
  return (
    <div className="px-2 py-1">
      <div className="text-[10px] text-zinc-500">{title}</div>
      {values.map((v, i) => {
        const w = (Math.min(Math.abs(v), range) / range) * 50;
        const dir = v >= 0 ? 1 : -1;
        return (
          <div key={i} className="flex items-center gap-2">
            <span className="w-4">{labels[i]}</span>
            <div className="flex-1 h-3 relative bg-zinc-100 dark:bg-zinc-800 rounded">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-zinc-300 dark:bg-zinc-700" />
              <div
                className="absolute top-0 bottom-0 rounded"
                style={{
                  background: colors[i],
                  left: dir > 0 ? '50%' : `calc(50% - ${w}%)`,
                  width: `${w}%`,
                }}
              />
            </div>
            <span className="tabular-nums w-12 text-right">{v.toFixed(2)}</span>
          </div>
        );
      })}
    </div>
  );
}
