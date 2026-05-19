/**
 * Left-to-right composition of unary functions.
 *
 * `compose(f, g, h)(x) === h(g(f(x)))`. Useful for chaining a per-view
 * transformer through extra app-level steps (e.g. denormalize → slice).
 */
export function compose<A, B>(f: (a: A) => B): (a: A) => B;
export function compose<A, B, C>(f: (a: A) => B, g: (b: B) => C): (a: A) => C;
export function compose<A, B, C, D>(
  f: (a: A) => B,
  g: (b: B) => C,
  h: (c: C) => D,
): (a: A) => D;
export function compose(
  ...fns: Array<(s: unknown) => unknown>
): (s: unknown) => unknown {
  return (sample) => fns.reduce<unknown>((acc, fn) => fn(acc), sample);
}
