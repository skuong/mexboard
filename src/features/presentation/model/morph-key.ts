import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';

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

export function withMorphKey(element: WithCustomData, key: string): Record<string, unknown> {
	return { ...element.customData, [MORPH_KEY]: key };
}

/** Lets two shapes with the same words pair without being linked. */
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
