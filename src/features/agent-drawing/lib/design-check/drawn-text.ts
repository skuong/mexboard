import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { PartRole } from '../outline/outline-part';
import type { Edges } from './edges';

export type DrawnText = Edges & {
	role: PartRole;
	text: string;
	fontSize: number;
	align: string;
	color: string;
	boxId: string | null;
	isTurned: boolean;
	paintedAt: number;
};

const USUAL_LETTER_WIDTH = 0.5;

export function readDrawnText(
	element: ExcalidrawElement,
	role: PartRole,
	edges: Edges,
	paintedAt: number,
): DrawnText[] {
	if (element.type !== 'text') return [];
	const scale = (edges.right - edges.left) / (element.width || 1);
	return [
		{
			...edges,
			role,
			text: element.text,
			fontSize: element.fontSize * scale,
			align: element.textAlign,
			color: element.strokeColor,
			boxId: element.containerId,
			isTurned: element.angle !== 0,
			paintedAt,
		},
	];
}

export function usualWidthOfWords({ text, fontSize }: DrawnText): number {
	const withoutMarks = text.replace(/\p{M}/gu, '');
	const longestLine = Math.max(...withoutMarks.split('\n').map((line) => line.length));
	return longestLine * fontSize * USUAL_LETTER_WIDTH;
}

export function edgesOfWords(drawnText: DrawnText): Edges {
	const { align, left, right, top, bottom } = drawnText;
	const width = Math.min(right - left, usualWidthOfWords(drawnText));
	const emptySpace = right - left - width;
	const spaceBefore = { left: 0, center: emptySpace / 2, right: emptySpace }[align] ?? 0;
	return { left: left + spaceBefore, right: left + spaceBefore + width, top, bottom };
}
