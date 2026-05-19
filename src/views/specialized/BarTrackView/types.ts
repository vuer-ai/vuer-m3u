export interface BarTrackInput {
  /** Per-frame channel values (length = number of bars). */
  values: number[];
  channelNames?: string[];
}
