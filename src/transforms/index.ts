/**
 * General transform helpers — dtype-agnostic combinators that views and
 * apps can build on. Per-view transformers (e.g. PoseTransformers) are
 * co-located with their view under `src/views/<area>/<view>/transformers.ts`.
 */

export { sliceData } from './slice';
export { fieldOf } from './field';
export { compose } from './compose';
export { passthrough } from './passthrough';
