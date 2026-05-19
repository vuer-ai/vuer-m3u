import type { SubtitleInput } from './types';

/**
 * dtype: Interval — `{ts, te, text? | label?, ...}`. Maps a list of intervals
 * to subtitle cues, optionally renaming the text field.
 */
export const fromInterval_text =
  (params: { textField?: string } = {}) =>
  (
    samples: Array<Record<string, unknown> & { ts: number; te: number }>,
  ): SubtitleInput => {
    const field = params.textField ?? 'text';
    return {
      cues: samples.map((s) => ({
        ts: s.ts,
        te: s.te,
        text: typeof s[field] === 'string' ? (s[field] as string) : '',
      })),
    };
  };
