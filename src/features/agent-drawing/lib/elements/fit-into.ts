import { getCommonBounds } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { SceneRect } from '@/features/presentation/model/deck';

/** Scales the elements together to fit the area, and centers them in it. */
export function fitInto(
	elements: readonly ExcalidrawElement[],
	area: SceneRect,
	maxScale = Number.POSITIVE_INFINITY,
): ExcalidrawElement[] {
	if (elements.length === 0) return [];
	const [minX, minY, maxX, maxY] = getCommonBounds(elements);
	const width = Math.max(maxX - minX, 1);
	const height = Math.max(maxY - minY, 1);
	const scale = Math.min(maxScale, area.width / width, area.height / height);
	const left = area.x + (area.width - width * scale) / 2;
	const top = area.y + (area.height - height * scale) / 2;
	return elements.map((element) => {
		const moved = {
			...element,
			x: left + (element.x - minX) * scale,
			y: top + (element.y - minY) * scale,
			width: element.width * scale,
			height: element.height * scale,
		};
		if ('points' in element) {
			Object.assign(moved, { points: element.points.map(([x, y]) => [x * scale, y * scale]) });
		}
		if (element.type === 'text') Object.assign(moved, { fontSize: element.fontSize * scale });
		return moved as ExcalidrawElement;
	});
}
