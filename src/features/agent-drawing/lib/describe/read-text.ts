import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';

export function readText(element: ExcalidrawElement): string[] {
	if (element.type !== 'text') return [];
	return [(element.originalText || element.text).replace(/\n\s*/g, ' ').trim()];
}
