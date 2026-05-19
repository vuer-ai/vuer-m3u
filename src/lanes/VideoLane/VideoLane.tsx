import { useMemo } from 'react';
import type { TimelineClock } from '../../core/timeline';
import { useClockContext } from '../../react/clock-context';
import { usePlaylist } from '../../react/hooks/use-playlist';

export interface VideoLaneProps {
  src: string;
  clock?: TimelineClock | null;
  className?: string;
  /** Optional WebVTT thumbnail track URL for scrubber previews. */
  thumbnails?: string;
  timeRange?: [number, number];
}

/**
 * VideoLane — compact strip showing video segment boundaries. Each m3u8
 * segment is rendered as a card; total length maps to width. Use
 * `VideoPlayer` for actual video playback.
 */
export function VideoLane({ src, clock, className, timeRange }: VideoLaneProps) {
  const resolved = useClockContext(clock);
  const { playlist } = usePlaylist({ url: src }, resolved);

  const cards = useMemo(() => {
    if (!playlist) return [];
    return playlist.segments.map((s) => ({
      idx: s.index,
      start: s.startTime,
      end: s.endTime,
    }));
  }, [playlist]);

  if (cards.length === 0) {
    return <div className={className} aria-label="VideoLane (loading)" />;
  }

  const [tMin, tMax] = timeRange ?? [
    cards[0].start,
    cards[cards.length - 1].end,
  ];
  const tSpan = Math.max(1e-6, tMax - tMin);
  const W = 1000;
  const H = 32;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label="VideoLane"
      style={{ width: '100%', height: '100%' }}
    >
      {cards.map((c) => {
        const x = ((c.start - tMin) / tSpan) * W;
        const w = Math.max(2, ((c.end - c.start) / tSpan) * W - 1);
        return (
          <g key={c.idx}>
            <rect x={x} y={3} width={w} height={H - 6} rx={2} className="fill-zinc-200 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-700" strokeWidth={1} />
            <text x={x + 4} y={H / 2 + 4} fontSize={9} className="fill-zinc-600 dark:fill-zinc-400">
              {`#${c.idx}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
