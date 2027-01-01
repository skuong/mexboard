import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { PlacedText } from '../layout/placed-parts';
import { SLIDE_FONTS } from '../theme/slide-font';

export function textElement(placed: PlacedText): ExcalidrawElement {
	const { text, x, y, fontSize, centerIn, color, font = 'hand' } = placed;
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
			textAlign: centerIn ? 'center' : 'left',
		},
	]);
	if (!element || !centerIn) return element as ExcalidrawElement;
	return { ...element, x: centerIn.x + (centerIn.width - element.width) / 2 };
}
