import type { MarkerLaneInput } from './types';

/** dtype: Event — `{ts, label?, color?}`. Field names overridable. */
export const fromEvent =
  (params: { labelField?: string; colorField?: string } = {}) =>
  (sample: Record<string, unknown> & { ts: number }): MarkerLaneInput => ({
    ts: sample.ts,
    label: pickString(sample, params.labelField ?? 'label'),
    color: pickString(sample, params.colorField ?? 'color'),
  });

function pickString(obj: Record<string, unknown>, field: string): string | undefined {
  const v = obj[field];
  return typeof v === 'string' ? v : undefined;
}
