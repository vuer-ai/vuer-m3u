import type { DetectionBoxInput } from './types';

/**
 * dtype: Interval — `{ts, te, bbox: [x,y,w,h], label?, ...}`. Optional
 * `bboxField` lets you rename the bbox key if your data uses a different one.
 */
export const fromInterval_bbox =
  (params: { bboxField?: string; labelField?: string } = {}) =>
  (
    samples: Array<Record<string, unknown> & { ts: number; te: number }>,
  ): DetectionBoxInput => {
    const bf = params.bboxField ?? 'bbox';
    const lf = params.labelField ?? 'label';
    return {
      boxes: samples
        .map((s) => {
          const bbox = s[bf];
          if (!Array.isArray(bbox) || bbox.length !== 4) return null;
          return {
            ts: s.ts,
            te: s.te,
            bbox: [bbox[0], bbox[1], bbox[2], bbox[3]] as [number, number, number, number],
            label: typeof s[lf] === 'string' ? (s[lf] as string) : undefined,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    };
  };
