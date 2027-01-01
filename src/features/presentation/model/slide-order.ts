import type { ExcalidrawFrameLikeElement } from '@excalidraw/excalidraw/element/types';
import { readSlideSettings } from './slide-settings';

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

function compareCanvasPosition(a: ExcalidrawFrameLikeElement, b: ExcalidrawFrameLikeElement) {
	const sameRow = Math.abs(a.y - b.y) < Math.min(a.height, b.height) / 2;
	return sameRow ? a.x - b.x : a.y - b.y;
}
