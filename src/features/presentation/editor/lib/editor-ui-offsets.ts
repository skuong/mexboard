/** How far each edge of the canvas is covered by Excalidraw's own panels, in pixels. */
export type CanvasOffsets = { top: number; right: number; bottom: number; left: number };

type PanelEdges = {
	canvasWidth: number;
	toolbarBottom: number | undefined;
	sidebarLeft: number | undefined;
	leftMenuRight: number | undefined;
};

/** Space kept between a panel and the content fitted beside it. */
const PANEL_GAP = 16;

/**
 * The offsets Excalidraw uses for its own zoom to fit, for left-to-right
 * layouts. Its API types list `getEditorUIOffsets`, but version 0.18 doesn't
 * expose it, so the same sums are done here.
 */
export function canvasOffsetsFrom(edges: PanelEdges): CanvasOffsets {
	return {
		top: (edges.toolbarBottom ?? 0) + PANEL_GAP,
		right: Math.max(edges.canvasWidth - (edges.sidebarLeft ?? edges.canvasWidth) + PANEL_GAP, 0),
		bottom: PANEL_GAP,
		left: Math.max(edges.leftMenuRight ?? 0, 0) + PANEL_GAP,
	};
}

/** Measures Excalidraw's toolbar, left menu and docked sidebar in the page. */
export function measureCanvasOffsets(canvasWidth: number): CanvasOffsets {
	const rectOf = (selector: string) =>
		document.querySelector(`.excalidraw ${selector}`)?.getBoundingClientRect();
	return canvasOffsetsFrom({
		canvasWidth,
		toolbarBottom: rectOf('.App-toolbar')?.bottom,
		sidebarLeft: rectOf('.sidebar')?.left,
		leftMenuRight: rectOf('.App-menu__left')?.right,
	});
}
