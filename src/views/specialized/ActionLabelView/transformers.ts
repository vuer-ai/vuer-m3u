import type { ActionLabelInput } from './types';

/**
 * dtype: Interval — `{ts, te, label?, ...}`. Pass-through projection;
 * supply `labelField` if your data uses a different key.
 */
export const fromInterval =
  (params: { labelField?: string } = {}) =>
  (
    samples: Array<Record<string, unknown> & { ts: number; te: number }>,
  ): ActionLabelInput => {
    const field = params.labelField ?? 'label';
    return {
      intervals: samples.map((s) => ({
        ts: s.ts,
        te: s.te,
        label: typeof s[field] === 'string' ? (s[field] as string) : '',
      })),
    };
  };
