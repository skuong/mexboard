import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { isPointInShape } from '../outline/free-drawing/point-in-shape';
import type { Edges } from './edges';

export type PlacedShape = {
	id: string;
	type: ExcalidrawElement['type'];
	edges: Edges;
	isFilled: boolean;
	plainFill: string | null;
	paintedAt: number;
};

type Point = { x: number; y: number };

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

export function coversPoint({ type, edges }: PlacedShape, { x, y }: Point): boolean {
	const { left, right, top, bottom } = edges;
	const area = { x: left, y: top, width: right - left, height: bottom - top };
	return isPointInShape(type, area, [x, y]);
}
