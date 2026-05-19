import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import type { TimelineClock } from '../../../core/timeline';
import { useClockContext } from '../../../react/clock-context';

export interface VideoPlayerProps {
  src: string;
  clock?: TimelineClock | null;
  className?: string;
}

/**
 * VideoPlayer
 *
 * Consumes an HLS playlist URL via hls.js. Sync to TimelineClock:
 *   • Duration: `<video>.durationchange` → `clock.extendDuration()`
 *   • Playback: `clock.on('seek')` → video.play/pause/seek/playbackRate
 *
 * Video chunks must use a codec supported by the browser's MSE (H.264 + AAC
 * is the safest baseline). The library's Playlist engine is intentionally
 * bypassed for video — hls.js handles demux/remux/ABR/MSE end-to-end.
 */
export function VideoPlayer({ src, clock, className }: VideoPlayerProps) {
  const resolvedClock = useClockContext(clock);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncDuration = () => {
      if (video.duration && isFinite(video.duration)) {
        resolvedClock.extendDuration(video.duration);
      }
    };

    video.addEventListener('durationchange', syncDuration);
    video.addEventListener('loadedmetadata', syncDuration);

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: false });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    }

    return () => {
      video.removeEventListener('durationchange', syncDuration);
      video.removeEventListener('loadedmetadata', syncDuration);
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [src, resolvedClock]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const unsubSeek = resolvedClock.on('seek', (e) => {
      switch (e.source) {
        case 'play':
          video.currentTime = e.time;
          video.playbackRate = resolvedClock.rate;
          video.play().catch(() => {});
          break;
        case 'pause':
          video.pause();
          break;
        case 'seek':
          video.currentTime = e.time;
          break;
        case 'rate':
          video.playbackRate = resolvedClock.rate;
          break;
      }
    });

    if (resolvedClock.playing) {
      video.currentTime = resolvedClock.time;
      video.playbackRate = resolvedClock.rate;
      video.play().catch(() => {});
    }

    return unsubSeek;
  }, [resolvedClock]);

  return <video ref={videoRef} className={className} controls={false} muted />;
}
