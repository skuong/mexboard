import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { OutlinePart } from '../outline/outline-part';

export function readText(element: ExcalidrawElement): string[] {
	if (element.type !== 'text') return [];
	return [(element.originalText || element.text).replace(/\n\s*/g, ' ').trim()];
}

export function readOutlineText(
	element: ExcalidrawElement,
	{ wordsBeforeCapitals }: OutlinePart,
): string[] {
	return readText(element).map((text) =>
		wordsBeforeCapitals?.toUpperCase() === text ? wordsBeforeCapitals : text,
	);
}
