/** How far each edge of the canvas is covered by Excalidraw's own panels, in pixels. */
export type CanvasOffsets = { top: number; right: number; bottom: number; left: number };

type PanelEdges = {
	canvasWidth: number;
	topBarBottom: number | undefined;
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
		top: (edges.topBarBottom ?? 0) + PANEL_GAP,
		right: Math.max(edges.canvasWidth - (edges.sidebarLeft ?? edges.canvasWidth) + PANEL_GAP, 0),
		bottom: PANEL_GAP,
		left: Math.max(edges.leftMenuRight ?? 0, 0) + PANEL_GAP,
	};
}

/**
 * Measures Excalidraw's bar above the canvas, left menu and docked sidebar,
 * from the canvas's own corner, since the slide rail can sit left of the canvas.
 * The bar can take two rows when the canvas is narrow, so all of it is measured.
 */
export function measureCanvasOffsets(canvasWidth: number): CanvasOffsets {
	const canvas = document.querySelector('.excalidraw')?.getBoundingClientRect();
	const rectOf = (selector: string) =>
		document.querySelector(`.excalidraw ${selector}`)?.getBoundingClientRect();
	const fromLeft = (x: number | undefined) =>
		x === undefined ? undefined : x - (canvas?.left ?? 0);
	const fromTop = (y: number | undefined) => (y === undefined ? undefined : y - (canvas?.top ?? 0));
	return canvasOffsetsFrom({
		canvasWidth,
		topBarBottom: fromTop(rectOf('.App-menu_top')?.bottom),
		sidebarLeft: fromLeft(rectOf('.sidebar')?.left),
		leftMenuRight: fromLeft(rectOf('.App-menu__left')?.right),
	});
}
