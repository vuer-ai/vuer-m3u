/**
 * Slice the `data` array of a numeric sample.
 *
 * Use when a view consumes a sub-range of channels (e.g. position is
 * `[0:3]` of a Transform 7-tuple).
 */
export const sliceData =
  (start: number, end: number) =>
  (sample: { data: number[] }): number[] =>
    sample.data.slice(start, end);
