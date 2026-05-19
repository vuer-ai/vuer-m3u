/**
 * Input schema for VideoPlayer. Video is opaque — the view consumes the
 * `src` URL directly via hls.js. The transformer is an identity passthrough
 * kept for API uniformity across the view catalog.
 */
export interface VideoPlayerInput {
  src: string;
}
