/**
 * Generic views — one per dtype family. Each view defines its own input
 * schema and ships named transformers that bridge from one or more dtypes
 * into that schema. There is NO library-level dtype → view dispatch table;
 * apps wire bindings directly in their `.dashrc` config.
 */

export * from './ScalarLineView';
export * from './VectorLineView';
export * from './EventDotView';
export * from './IntervalPillView';
export * from './VideoPlayer';
export * from './AudioWaveView';
export * from './ImageFrameView';
