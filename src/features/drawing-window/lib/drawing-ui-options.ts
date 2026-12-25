import type { ExcalidrawProps } from '@excalidraw/excalidraw/types';

/**
 * Excalidraw shuts a panel it lays over the canvas on any press outside it,
 * the slide rail's New slide button included. Docking the slides and
 * animations panel at every window width keeps it open until you close it.
 */
export const DRAWING_UI_OPTIONS = {
	dockedSidebarBreakpoint: 0,
} satisfies ExcalidrawProps['UIOptions'];
