export type CanvasOffsets = { top: number; right: number; bottom: number; left: number };

type PanelEdges = {
	canvasWidth: number;
	topBarBottom: number | undefined;
	sidebarLeft: number | undefined;
	leftMenuRight: number | undefined;
};

const PANEL_GAP = 16;

export function canvasOffsetsFrom(edges: PanelEdges): CanvasOffsets {
	return {
		top: (edges.topBarBottom ?? 0) + PANEL_GAP,
		right: Math.max(edges.canvasWidth - (edges.sidebarLeft ?? edges.canvasWidth) + PANEL_GAP, 0),
		bottom: PANEL_GAP,
		left: Math.max(edges.leftMenuRight ?? 0, 0) + PANEL_GAP,
	};
}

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
