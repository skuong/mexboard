import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { Placement } from '../layout/placement';
import { SLIDE_FONTS } from '../theme/slide-font';
import type { FreeText } from './free-text';

export function freeTextElement(text: FreeText, placement: Placement): ExcalidrawElement {
	const { words, lines, fontSize, font, color, align, wrapsAtWidth } = text;
	const { excalidrawId, lineHeight } = SLIDE_FONTS[font];
	const area = placement.rect(text.area);
	const [element] = convertToExcalidrawElements([
		{
			type: 'text',
			text: lines.join('\n'),
			...area,
			fontSize: fontSize * placement.scale,
			fontFamily: excalidrawId,
			lineHeight: lineHeight as never,
			strokeColor: color,
			textAlign: align,
		},
	]);
	if (!element) throw new Error('Excalidraw made no element for the text.');
	if (!wrapsAtWidth) return { ...element, x: area.x, y: area.y };
	return { ...element, ...area, originalText: words, autoResize: false } as ExcalidrawElement;
}

export function textInsideBox(
	box: ExcalidrawElement,
	text: ExcalidrawElement,
): [box: ExcalidrawElement, text: ExcalidrawElement] {
	return [
		{ ...box, boundElements: [...(box.boundElements ?? []), { type: 'text', id: text.id }] },
		{
			...text,
			containerId: box.id,
			verticalAlign: 'middle',
			angle: box.angle,
		} as ExcalidrawElement,
	];
}
