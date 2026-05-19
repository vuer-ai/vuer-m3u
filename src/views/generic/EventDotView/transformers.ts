import type { EventDotInput } from './types';

/**
 * dtype: Event — `{ts, label?, color?, ...}`. Pass-through projection
 * preserving optional `label` and `color` fields.
 */
export const fromEvent =
  (params: { labelField?: string; colorField?: string } = {}) =>
  (sample: Record<string, unknown> & { ts: number }): EventDotInput => ({
    ts: sample.ts,
    label: pickString(sample, params.labelField ?? 'label'),
    color: pickString(sample, params.colorField ?? 'color'),
  });

function pickString(obj: Record<string, unknown>, field: string): string | undefined {
  const v = obj[field];
  return typeof v === 'string' ? v : undefined;
}
