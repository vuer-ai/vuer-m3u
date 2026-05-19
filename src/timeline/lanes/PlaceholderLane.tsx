import type { ResolvedTrack } from '../types/container';

export interface PlaceholderLaneProps {
  /** The ResolvedTrack with no Lane / View bound. */
  track: ResolvedTrack;
}

/**
 * Fallback lane for tracks where neither `Lane` nor `View` is bound.
 * Visible during development so missing wiring is immediately obvious; in
 * production the empty lane at least preserves row layout.
 */
export function PlaceholderLane({ track }: PlaceholderLaneProps) {
  return (
    <div className="h-full flex items-center justify-center text-xs text-zinc-500 dark:text-zinc-500 font-mono">
      <span className="opacity-60">no lane / view bound for</span>
      <span className="mx-1 px-1 rounded bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
        {track.path}
      </span>
    </div>
  );
}
PlaceholderLane.displayName = 'PlaceholderLane';
