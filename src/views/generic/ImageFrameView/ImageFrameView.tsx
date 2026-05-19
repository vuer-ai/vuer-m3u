export interface ImageFrameViewProps {
  src: string;
  className?: string;
  alt?: string;
}

/**
 * ImageFrameView — v1: single-image render. Frame-series scrubbing (m3u8
 * playlist of images keyed off the clock) is out of scope for v1; layer
 * that on top in the application by selecting `src` per current frame.
 */
export function ImageFrameView({ src, className, alt = 'frame' }: ImageFrameViewProps) {
  return <img src={src} className={className} alt={alt} />;
}
