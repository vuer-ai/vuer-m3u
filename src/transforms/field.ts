/**
 * Project a single field from a record-shaped sample.
 *
 * Use when a discrete event sample has multiple fields and the view only
 * needs one (e.g. `fieldOf('label')(sample)`).
 */
export const fieldOf =
  <S, K extends keyof S>(field: K) =>
  (sample: S): S[K] =>
    sample[field];
