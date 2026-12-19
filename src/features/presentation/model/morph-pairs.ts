import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DeckSlide } from './deck';
import { morphTextKey, readMorphKey } from './morph-key';

/** A shape on the slide before and the shape it turns into on the slide that arrives by Morph. */
export type MorphPair = { fromId: string; toId: string };

/** The pairs of each slide that arrives by Morph, by that slide's frame id. */
export type MorphPlans = Record<string, MorphPair[]>;

type MorphItem = { id: string; keys: [string, string | null] };

/**
 * Pairs the shapes of every slide that arrives by Morph with the slide before
 * it. Shapes pair by morph name first, then by the text they show. A name or
 * text used twice on one slide pairs nothing, since it can't say which is which.
 */
export function planMorphs(
	elements: readonly ExcalidrawElement[],
	slides: readonly DeckSlide[],
): MorphPlans {
	const byId = new Map(elements.map((element) => [element.id, element]));
	const plans: MorphPlans = {};
	slides.forEach((slide, index) => {
		const before = slides[index - 1];
		if (!before || slide.settings.transition !== 'morph') return;
		plans[slide.frameId] = pairItems(morphItems(before, byId), morphItems(slide, byId));
	});
	return plans;
}

/** Every element that takes part in a morph, so it can be drawn on its own. */
export function morphingElementIds(plans: MorphPlans): Set<string> {
	return new Set(Object.values(plans).flatMap((pairs) => pairs.flatMap((p) => [p.fromId, p.toId])));
}

function morphItems(slide: DeckSlide, byId: ReadonlyMap<string, ExcalidrawElement>): MorphItem[] {
	return slide.elementIds.flatMap((id) => {
		const element = byId.get(id);
		// A label morphs with its shape, so it is never paired on its own.
		if (!element || (element.type === 'text' && element.containerId)) return [];
		return [{ id, keys: [readMorphKey(element), morphTextKey(element, byId)] }];
	});
}

function pairItems(from: MorphItem[], to: MorphItem[]): MorphPair[] {
	const pairs: MorphPair[] = [];
	const paired = new Set<string>();
	for (const keyIndex of [0, 1] as const) {
		const toByKey = uniqueByKey(to, keyIndex, paired);
		for (const [key, fromItem] of uniqueByKey(from, keyIndex, paired)) {
			const toItem = toByKey.get(key);
			if (!toItem) continue;
			pairs.push({ fromId: fromItem.id, toId: toItem.id });
			paired.add(fromItem.id).add(toItem.id);
		}
	}
	return pairs;
}

function uniqueByKey(items: MorphItem[], keyIndex: 0 | 1, skip: ReadonlySet<string>) {
	const byKey = new Map<string, MorphItem>();
	const repeated = new Set<string>();
	for (const item of items) {
		const key = item.keys[keyIndex];
		if (!key || skip.has(item.id)) continue;
		if (byKey.has(key)) repeated.add(key);
		byKey.set(key, item);
	}
	for (const key of repeated) byKey.delete(key);
	return byKey;
}
