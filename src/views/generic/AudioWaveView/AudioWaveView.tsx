import type { TimelineClock } from '../../../core/timeline';

export interface AudioWaveViewProps {
  src: string;
  clock?: TimelineClock | null;
  className?: string;
}

/**
 * AudioWaveView — v1 placeholder. Renders an `<audio>` element with the
 * given src and a placeholder waveform strip. Full waveform rendering
 * (peaks, scrubbing) is out of scope for v1; integrate WaveSurfer or
 * decode peaks server-side later.
 */
export function AudioWaveView({ src, className }: AudioWaveViewProps) {
  return (
    <div className={className} aria-label="AudioWaveView">
      <svg viewBox="0 0 320 24" role="img" aria-label="Audio waveform placeholder">
        <line x1={0} y1={12} x2={320} y2={12} stroke="currentColor" strokeOpacity={0.3} />
        <text x={4} y={16} fontSize={10} fill="currentColor">
          audio
        </text>
      </svg>
      <audio src={src} controls={false} />
    </div>
  );
}
