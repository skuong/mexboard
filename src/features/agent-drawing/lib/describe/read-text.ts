import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';

/** An element's text, with the lines Mexboard broke it into joined again. */
export function readText(element: ExcalidrawElement): string[] {
	if (element.type !== 'text') return [];
	return [(element.originalText || element.text).replace(/\n\s*/g, ' ').trim()];
}
