import type { ExcalidrawFrameLikeElement } from '@excalidraw/excalidraw/element/types';
import { readSlideSettings } from './slide-settings';

/**
 * Deck order: slides with a saved order first, then new frames by where
 * they sit on the canvas, row by row and left to right.
 */
export function sortSlideFrames(
	frames: readonly ExcalidrawFrameLikeElement[],
): ExcalidrawFrameLikeElement[] {
	return [...frames].sort((a, b) => {
		const orderA = readSlideSettings(a).order;
		const orderB = readSlideSettings(b).order;
		if (orderA !== null && orderB !== null) return orderA - orderB;
		if (orderA !== null) return -1;
		if (orderB !== null) return 1;
		return compareCanvasPosition(a, b);
	});
}

// Frames count as one row when their tops are less than half a frame apart.
function compareCanvasPosition(a: ExcalidrawFrameLikeElement, b: ExcalidrawFrameLikeElement) {
	const sameRow = Math.abs(a.y - b.y) < Math.min(a.height, b.height) / 2;
	return sameRow ? a.x - b.x : a.y - b.y;
}
