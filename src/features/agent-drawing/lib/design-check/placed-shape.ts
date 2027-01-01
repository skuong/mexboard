import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { Edges } from './edges';

export type PlacedShape = {
	id: string;
	type: ExcalidrawElement['type'];
	edges: Edges;
	isFilled: boolean;
	plainFill: string | null;
	paintedAt: number;
};

export function readPlacedShape(
	element: ExcalidrawElement,
	edges: Edges,
	paintedAt: number,
): PlacedShape[] {
	const { id, type, backgroundColor, fillStyle, opacity, angle } = element;
	if (type === 'text' || type === 'frame') return [];
	const isFilled = backgroundColor !== 'transparent';
	const isPlain = isFilled && fillStyle === 'solid' && opacity === 100 && angle === 0;
	return [{ id, type, edges, isFilled, plainFill: isPlain ? backgroundColor : null, paintedAt }];
}

export function covers({ type, edges }: PlacedShape, x: number, y: number): boolean {
	const { left, right, top, bottom } = edges;
	const across = Math.abs(x - (left + right) / 2) / ((right - left) / 2);
	const down = Math.abs(y - (top + bottom) / 2) / ((bottom - top) / 2);
	if (type === 'ellipse') return across ** 2 + down ** 2 <= 1;
	if (type === 'diamond') return across + down <= 1;
	return across <= 1 && down <= 1;
}
