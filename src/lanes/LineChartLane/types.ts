/**
 * LineChartLane consumes the same input as VectorLineView — values + optional
 * channel labels. The lane variant renders as a thin horizontal strip
 * suitable for multi-track timeline rows; the view variant is the full
 * panel.
 */
export interface LineChartLaneInput {
  values: number[];
  channelNames?: string[];
  channelGroups?: string[][];
}
