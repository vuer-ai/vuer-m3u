import type { PillLaneInput } from './types';

/** dtype: Interval — `{ts, te, label?, color?}`. Field names overridable. */
export const fromInterval =
  (params: { labelField?: string; colorField?: string } = {}) =>
  (
    sample: Record<string, unknown> & { ts: number; te: number },
  ): PillLaneInput => ({
    ts: sample.ts,
    te: sample.te,
    label: pickString(sample, params.labelField ?? 'label'),
    color: pickString(sample, params.colorField ?? 'color'),
  });

function pickString(obj: Record<string, unknown>, field: string): string | undefined {
  const v = obj[field];
  return typeof v === 'string' ? v : undefined;
}
