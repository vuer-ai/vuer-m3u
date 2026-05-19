/**
 * Input schema for IntervalPillView. Each input represents a duration event
 * projected from a decoded sample.
 */
export interface IntervalPillInput {
  ts: number;
  te: number;
  label?: string;
  color?: string;
}
