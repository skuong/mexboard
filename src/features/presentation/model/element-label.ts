import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';

const MAX_LABEL_LENGTH = 32;

const TYPE_NAMES: Partial<Record<ExcalidrawElement['type'], string>> = {
	rectangle: 'Rectangle',
	diamond: 'Diamond',
	ellipse: 'Ellipse',
	arrow: 'Arrow',
	line: 'Line',
	freedraw: 'Drawing',
	text: 'Text',
	image: 'Image',
};

/** A short name for what a step animates, such as its text or the kind of shape. */
export function stepLabel(elements: readonly ExcalidrawElement[]): string {
	const text = elements.find((element) => element.type === 'text');
	if (text && text.type === 'text' && text.text.trim()) return shorten(text.text);
	const first = elements[0];
	if (!first) return 'Nothing';
	const name = TYPE_NAMES[first.type] ?? 'Shape';
	return elements.length > 1 ? `${name} and ${elements.length - 1} more` : name;
}

function shorten(text: string) {
	const oneLine = text.replace(/\s+/g, ' ').trim();
	return oneLine.length > MAX_LABEL_LENGTH ? `${oneLine.slice(0, MAX_LABEL_LENGTH - 1)}…` : oneLine;
}
