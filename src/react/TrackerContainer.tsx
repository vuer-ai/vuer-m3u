import { useContext, type ReactNode } from 'react';
import type { TimelineClock } from '../core/timeline';
import type {
  TimelineContainerConfig,
  ResolvedTrack,
} from '../timeline/types/container';
import { ClockContext, ClockProvider } from './clock-context';
import { useTimeline } from './hooks/use-timeline';
import { TimelineController } from './TimelineController';

export interface TrackerContainerProps {
  /** Resolved config — same shape as `TimelineContainer`. The identical
   *  object drives both containers; swap components, no data transformation. */
  config: TimelineContainerConfig;
  /** Optional shared TimelineClock. */
  clock?: TimelineClock | null;
  /** Mount an inline `<TimelineController>` (play/pause/seek). */
  controller?: boolean;
  className?: string;
  /** Per-track title renderer. Return `null` to suppress; default uses
   *  `track.name` or the last segment of `track.path`. */
  renderTitle?: (track: ResolvedTrack) => ReactNode;
}

/**
 * Instant-state analog of `<TimelineContainer>`. Dispatches each resolved
 * track row to its `View` component. No registry, no per-dtype defaults.
 *
 * Layout defaults to a vertical stack. Apps wanting a grid override
 * `className` or compose multiple `<TrackerContainer>`s.
 */
export function TrackerContainer({
  config,
  clock: clockProp,
  controller = false,
  className,
  renderTitle,
}: TrackerContainerProps) {
  const ctxClock = useContext(ClockContext);
  const tl = useTimeline(config.duration, clockProp ?? ctxClock);

  return (
    <ClockProvider clock={tl.clock}>
      <div className={className ?? 'flex flex-col gap-3'}>
        {config.tracks
          .filter((t) => !t.hidden)
          .map((track) => {
            const title = renderTitle ? renderTitle(track) : defaultTitle(track);
            const props: Record<string, unknown> = { ...(track.viewProps ?? {}) };
            if (track.src !== undefined) props.src = track.src;
            if (track.data !== undefined) props.data = track.data;
            if (track.transformer !== undefined) props.transformer = track.transformer;
            // Prefer View (full panel) for tracker; fall back to Lane.
            const Component = track.View ?? track.Lane;
            if (!Component) return null;
            return (
              <section
                key={track.slot ? `${track.path}@${track.slot}` : track.path}
                data-path={track.path}
                className="min-w-0"
              >
                {title != null && title !== false ? (
                  <header className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 px-0.5">
                    {title}
                  </header>
                ) : null}
                <Component {...props} />
              </section>
            );
          })}
        {controller && (
          <TimelineController
            state={tl.state}
            onPlay={tl.play}
            onPause={tl.pause}
            onSeek={tl.seek}
            onSpeedChange={tl.setPlaybackRate}
            onLoopChange={tl.setLoop}
          />
        )}
      </div>
    </ClockProvider>
  );
}

function pathLeaf(path: string): string {
  const i = path.lastIndexOf('/');
  return i < 0 ? path : path.slice(i + 1);
}

function defaultTitle(track: ResolvedTrack): ReactNode {
  return track.name ?? pathLeaf(track.path);
}
