/**
 * Input schema for ImageFrameView. Image is opaque — the view consumes a
 * single image URL or a per-frame URL list. Transformer is identity for
 * catalog uniformity.
 */
export interface ImageFrameInput {
  src: string;
}
