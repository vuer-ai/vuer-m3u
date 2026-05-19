/**
 * Input schema for AudioWaveView. Audio is opaque — the view consumes the
 * `src` URL directly. Identity transformer kept for API uniformity.
 */
export interface AudioWaveInput {
  src: string;
}
