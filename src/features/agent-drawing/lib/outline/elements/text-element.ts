import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { PlacedText } from '../layout/placed-parts';
import { SLIDE_FONTS } from '../theme/slide-font';

export function textElement(placed: PlacedText): ExcalidrawElement {
	const { text, x, y, fontSize, centerIn, rightEdge, color, font = 'hand' } = placed;
	const { excalidrawId, lineHeight } = SLIDE_FONTS[font];
	const [element] = convertToExcalidrawElements([
		{
			type: 'text',
			text,
			x,
			y,
			fontSize,
			fontFamily: excalidrawId,
			lineHeight: lineHeight as never,
			strokeColor: color,
			textAlign: textAlign(placed),
		},
	]);
	if (!element) throw new Error('Excalidraw made no element for the text.');
	if (rightEdge !== undefined) return { ...element, x: rightEdge - element.width };
	if (centerIn) return { ...element, x: centerIn.x + (centerIn.width - element.width) / 2 };
	return element;
}

function textAlign({ centerIn, rightEdge }: PlacedText): 'left' | 'center' | 'right' {
	if (rightEdge !== undefined) return 'right';
	return centerIn ? 'center' : 'left';
}
