import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { isFrameElement } from '@/features/presentation/model/deck';

/**
 * Copies library elements for a slide: new ids that still point at each
 * other, no links, and no frame, since a slide is a frame itself.
 */
export function withFreshIds(elements: readonly ExcalidrawElement[]): ExcalidrawElement[] {
	const copied = elements.filter((element) => !isFrameElement(element));
	const newIds = new Map<string, string>();
	for (const { id, groupIds } of copied) {
		for (const oldId of [id, ...groupIds]) {
			if (!newIds.has(oldId)) newIds.set(oldId, crypto.randomUUID());
		}
	}
	return copied.map((element) => ({
		...renameIds(element, newIds),
		frameId: null,
		link: null,
		locked: false,
	}));
}

/** Changes every string that is one of the ids, wherever the element refers to it. */
function renameIds<Value>(value: Value, newIds: ReadonlyMap<string, string>): Value {
	if (typeof value === 'string') return (newIds.get(value) ?? value) as Value;
	if (Array.isArray(value)) return value.map((item) => renameIds(item, newIds)) as Value;
	if (typeof value !== 'object' || value === null) return value;
	return Object.fromEntries(
		Object.entries(value).map(([key, field]) => [key, renameIds(field, newIds)]),
	) as Value;
}
