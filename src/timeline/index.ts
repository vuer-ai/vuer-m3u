/**
 * Timeline submodule entry.
 *
 * Layout container + supporting UI primitives. No dispatch / view-name
 * registry / per-dtype defaults — apps build a `TimelineContainerConfig`
 * with resolved component refs and pass it to `<TimelineContainer>`.
 */

// Resolved-config types (the shape `<TimelineContainer>` accepts)
export type {
  TimelineContainerConfig,
  ResolvedTrack,
  GroupOverride,
} from './types/container';

// Tree utilities (path-based hierarchy)
export {
  flattenTree,
  hiddenInheritance,
  initialCollapsed,
} from './tree';
export type { TreeRow, TreeTrackRow, TreeGroupRow } from './tree';

// Coords utilities
export {
  MIN_PX_PER_SEC,
  MAX_PX_PER_SEC,
  clampPxPerSec,
  clampScrollSec,
  timeToX,
  xToTime,
  zoomAtCursor,
  fitViewport,
} from './coords';
export type { ViewportCoords } from './coords';

// Viewport provider / hook
export {
  TimelineViewportProvider,
  useTimelineViewport,
  useObservedWidth,
} from './viewport';
export type {
  TimelineViewport,
  TimelineViewportProviderProps,
} from './viewport';

// Auto-follow hook
export { useAutoFollow } from './use-auto-follow';

// Hover guide — legacy
export { HoverGuide } from './HoverGuide';
export type { HoverGuideProps } from './HoverGuide';

// Ruler primitives
export { Tick } from './Tick';
export { EventDot } from './EventDot';

// Cursor overlay + hover cursor
export { CursorOverlay } from './CursorOverlay';
export type { CursorOverlayProps } from './CursorOverlay';
export { TimelineCursor } from './TimelineCursor';
export type { TimelineCursorProps } from './TimelineCursor';

// Bottom navigation capsule
export { NavigationControls } from './NavigationControls';
export type { NavigationControlsProps } from './NavigationControls';

// Off-screen wedge indicators
export { LeftWedge, RightWedge } from './Wedges';
export type { WedgeProps } from './Wedges';

// Shared color palette + duration formatter
export {
  isSemanticColor,
  resolveColor,
  bgClasses,
  textClasses,
  borderClasses,
  leftWedgeClasses,
  rightWedgeClasses,
} from './colors';
export type { SemanticColor } from './colors';
export { formatDuration } from './duration';

// Icons
export { Icon } from './Icon';
export type { IconName, IconProps } from './Icon';

// Tree cell (default)
export { TreeCellDefault } from './TreeCellDefault';
export type { TreeCellProps } from './TreeCellDefault';

// Lane fallback + shared hatch overlay
export { PlaceholderLane } from './lanes/PlaceholderLane';
export type { PlaceholderLaneProps } from './lanes/PlaceholderLane';
export { UnloadedHatch } from './lanes/UnloadedHatch';
export type { UnloadedHatchProps } from './lanes/UnloadedHatch';

// Root component
export { TimelineContainer } from './TimelineContainer';
export type { TimelineContainerProps } from './TimelineContainer';
