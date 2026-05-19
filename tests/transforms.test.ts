import { describe, expect, it } from 'vitest';
import { sliceData, fieldOf, compose, passthrough } from '../src/transforms';

describe('sliceData', () => {
  it('returns the requested slice of `data`', () => {
    const fn = sliceData(0, 3);
    expect(fn({ data: [1, 2, 3, 4, 5, 6, 7] })).toEqual([1, 2, 3]);
  });

  it('handles end > length safely (slice clamps)', () => {
    const fn = sliceData(2, 99);
    expect(fn({ data: [1, 2, 3] })).toEqual([3]);
  });
});

describe('fieldOf', () => {
  it('projects a typed field', () => {
    const fn = fieldOf<{ ts: number; label: string }, 'label'>('label');
    expect(fn({ ts: 1, label: 'hello' })).toBe('hello');
  });
});

describe('compose', () => {
  it('chains unary fns left-to-right', () => {
    const inc = (n: number) => n + 1;
    const dbl = (n: number) => n * 2;
    expect(compose(inc, dbl)(3)).toBe(8); // (3+1)*2
    expect(compose(dbl, inc)(3)).toBe(7); // (3*2)+1
  });
});

describe('passthrough', () => {
  it('returns the input unchanged', () => {
    const fn = passthrough<number>();
    expect(fn(42)).toBe(42);
    const obj = { a: 1 };
    expect(passthrough<typeof obj>()(obj)).toBe(obj);
  });
});
