import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { SlideView_Deserialize } from '@/bindings';
import type { DeckSlide } from '@/features/presentation/model/deck';
import { type OutlinePart, readOutlinePart } from '../outline/outline-part';
import { describeCards } from './describe-cards';
import { readText } from './read-text';

type SlidePiece = { element: ExcalidrawElement; part: OutlinePart | null };

export function describeSlide(
	slide: DeckSlide,
	number: number,
	byId: ReadonlyMap<string, ExcalidrawElement>,
): SlideView_Deserialize {
	const frame = byId.get(slide.frameId);
	const outline = frame ? readOutlinePart(frame) : null;
	const pieces = slide.elementIds.flatMap((id): SlidePiece[] => {
		const element = byId.get(id);
		if (!element) return [];
		const part = readOutlinePart(element);
		return [{ element, part: outline && part?.slideKey === outline.slideKey ? part : null }];
	});
	const textsOf = (role: OutlinePart['role']) =>
		pieces.flatMap(({ element, part }) => (part?.role === role ? readText(element) : []));

	return {
		number,
		name: slide.name,
		key: outline?.slideKey ?? null,
		layout: outline?.layout ?? null,
		diagram: outline?.diagram ?? null,
		title: textsOf('title').at(-1) ?? null,
		subtitle: textsOf('subtitle').at(-1) ?? null,
		bullets: textsOf('bullet').map((text) => text.replace(/^•\s*/, '')),
		cards: describeCards(pieces),
		icons: iconNames(pieces),
		otherText: pieces.flatMap(({ element, part }) =>
			element.type === 'text' && !part ? element.originalText || element.text : [],
		),
		notes: slide.settings.notes,
		transition: slide.settings.transition,
		transitionMs: slide.settings.transitionMs,
		transitionEasing: slide.settings.transitionEasing,
		hidden: slide.settings.hidden,
		// The first click plays by itself when the slide appears.
		clicks: Math.max(0, slide.clicks.length - 1),
		elementCount: slide.elementIds.length,
	};
}

/** Each icon once, though it's usually made of several shapes in one group. */
function iconNames(pieces: readonly SlidePiece[]): string[] {
	const namesByGroup = new Map<string | undefined, string>();
	for (const { element, part } of pieces) {
		if (part?.role === 'icon' && part.icon) namesByGroup.set(element.groupIds.at(-1), part.icon);
	}
	return [...namesByGroup.values()];
}
