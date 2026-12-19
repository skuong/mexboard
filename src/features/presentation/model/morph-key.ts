import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';

/** Key under an element's `customData` that names the shapes it morphs with. */
export const MORPH_KEY = 'mexboardMorph';

type WithCustomData = { id: string; customData?: Record<string, unknown> };

/**
 * The name a shape morphs under. Shapes with the same name on two slides that
 * follow each other move into place. A shape is named by its own id until a
 * copy or a hand pairing gives it the name of another.
 */
export function readMorphKey(element: WithCustomData): string {
	const stored = element.customData?.[MORPH_KEY];
	return typeof stored === 'string' && stored.length > 0 ? stored : element.id;
}

/** Returns the element's `customData` with its morph name set. */
export function withMorphKey(element: WithCustomData, key: string): Record<string, unknown> {
	return { ...element.customData, [MORPH_KEY]: key };
}

/**
 * The words a shape shows, so two shapes with the same text pair without
 * being linked: a text element's own text, or the label inside a shape.
 */
export function morphTextKey(
	element: ExcalidrawElement,
	byId: ReadonlyMap<string, ExcalidrawElement>,
): string | null {
	if (element.type === 'text') return textOf(element);
	const label = element.boundElements?.find((bound) => bound.type === 'text');
	const text = label ? byId.get(label.id) : undefined;
	const words = text?.type === 'text' ? textOf(text) : null;
	return words ? `label:${words}` : null;
}

function textOf(element: ExcalidrawElement): string | null {
	if (element.type !== 'text') return null;
	const words = (element.originalText ?? element.text).trim();
	return words ? `text:${words}` : null;
}
