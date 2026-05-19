/**
 * Input schema for EventDotView. Each input represents a single instant
 * event projected from a decoded sample.
 */
export interface EventDotInput {
  ts: number;
  label?: string;
  /** Optional per-event color override. */
  color?: string;
}
