/**
 * Identity transformer factory. Returns the sample unchanged.
 *
 * Useful as a default for views whose input schema already matches the
 * track's decoded shape, or as a placeholder while developing.
 */
export const passthrough =
  <T>() =>
  (sample: T): T =>
    sample;
