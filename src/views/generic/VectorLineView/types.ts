/**
 * Input schema for VectorLineView.
 *
 * The view consumes a vector value plus optional channel metadata. Each
 * frame yields one VectorLineInput; the view buffers them internally to
 * draw a multi-channel line chart.
 */
export interface VectorLineInput {
  /** Per-frame vector values (length = number of channels). */
  values: number[];
  /** Optional per-channel display names; falls back to "ch0..chN-1". */
  channelNames?: string[];
  /** Optional grouping for visual separation. Each group is a list of
   *  channel names matching `channelNames`. */
  channelGroups?: string[][];
}
