import { useMemo } from 'react';
import {
  TimelineContainer,
  TrackerContainer,
  TimelineController,
  ClockProvider,
  useTimeline,
  type TrackRow,
} from '@vuer-ai/vuer-m3u';
import { resolveDashboard, type DashRc } from './resolve-config';
import dashrcJson from '../.dashrc.json';
import serverTracksJson from '../mock-data/server-tracks.json';

const dashrc = dashrcJson as DashRc;
const serverTracks = serverTracksJson as TrackRow[];

/**
 * Reference Dashboard. Reads `.dashrc` + server tracks at module load,
 * resolves them into TWO container configs (timeline + tracker), and
 * mounts each container with the right layout:
 *   • TimelineContainer always spans the full row width.
 *   • TrackerContainer panels are arranged in a 2-column grid.
 *   • A standalone TimelineController is mounted ONLY when no
 *     TimelineContainer is present (the timeline header has its own
 *     transport controls built in).
 */
export function Dashboard() {
  const resolved = useMemo(() => resolveDashboard(dashrc, serverTracks), []);
  const hasTimeline = resolved.timeline.tracks.length > 0;
  const hasTracker = resolved.tracker.tracks.length > 0;

  const { clock, state, play, pause, seek, setPlaybackRate, setLoop } =
    useTimeline(resolved.meta.duration);

  return (
    <ClockProvider clock={clock}>
      <div className="flex flex-col gap-4 p-6 max-w-7xl mx-auto">
        <header className="space-y-1">
          <h1 className="text-lg font-semibold">{resolved.meta.name ?? resolved.meta.id}</h1>
          {resolved.meta.description ? (
            <p className="text-sm text-zinc-500">{resolved.meta.description}</p>
          ) : null}
        </header>

        {hasTimeline && (
          <TimelineContainer config={resolved.timeline} clock={clock} />
        )}

        {hasTracker && (
          <TrackerContainer
            config={resolved.tracker}
            clock={clock}
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
          />
        )}

        {!hasTimeline && (
          <div className="sticky bottom-0 bg-white dark:bg-zinc-950 pt-3 pb-1">
            <TimelineController
              state={state}
              onPlay={play}
              onPause={pause}
              onSeek={seek}
              onSpeedChange={setPlaybackRate}
              onLoopChange={setLoop}
            />
          </div>
        )}
      </div>
    </ClockProvider>
  );
}
