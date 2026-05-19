/**
 * Input schema for ScalarLineView.
 *
 * The view consumes per-frame scalar data via a transformer that produces
 * a single number from each decoded sample.
 */
export interface ScalarLineInput {
  /** Per-frame scalar value. */
  value: number;
}
