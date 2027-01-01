import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type { SlideChange } from '@/bindings';
import { buildDeck } from '@/features/presentation/model/deck';
import { newSlideRect } from '@/features/presentation/model/new-slide-rect';
import type { SlideIcons } from '../icons/load-slide-icons';
import {
	deleteOutlineParts,
	findOutlineFrame,
	newOutlineFrame,
	type SlideOutline,
	updatedOutlineFrame,
} from './outline-frame';
import { readOutlinePart } from './outline-part';
import { slideElements } from './slide-elements';

type SlideOutcome = { elements: ExcalidrawElement[]; files: BinaryFiles; change: SlideChange };

export function isUnchanged(
	elements: readonly ExcalidrawElement[],
	{ slide, fingerprint }: SlideOutline,
): boolean {
	const frame = findOutlineFrame(elements, slide.key);
	return frame !== null && readOutlinePart(frame)?.fingerprint === fingerprint;
}

export async function applySlide(
	elements: ExcalidrawElement[],
	outline: SlideOutline,
	icons: SlideIcons,
): Promise<SlideOutcome> {
	if (isUnchanged(elements, outline)) return { elements, files: {}, change: 'unchanged' };
	const { slide, theme } = outline;
	const existing = findOutlineFrame(elements, slide.key);
	if (existing) {
		const frame = updatedOutlineFrame(existing, outline);
		const content = await slideElements(slide, theme, { id: frame.id, rect: frame }, icons);
		const kept = deleteOutlineParts(elements, slide.key);
		const frameIndex = kept.findIndex((element) => element.id === frame.id);
		kept.splice(frameIndex, 1, ...content.elements, frame);
		kept.splice(lowestPlaceOn(frame.id, kept), 0, ...content.background);
		return { elements: kept, files: content.files, change: 'updated' };
	}
	const deck = buildDeck(elements);
	const hasSavedOrder = deck.some((deckSlide) => deckSlide.settings.order !== null);
	const rect = newSlideRect(deck[deck.length - 1]?.rect);
	const frame = newOutlineFrame(outline, rect, hasSavedOrder ? deck.length : null);
	const content = await slideElements(slide, theme, { id: frame.id, rect }, icons);
	return {
		elements: [...elements, ...content.background, ...content.elements, frame],
		files: content.files,
		change: 'created',
	};
}

function lowestPlaceOn(frameId: string, elements: readonly ExcalidrawElement[]): number {
	return elements.findIndex((element) => element.frameId === frameId || element.id === frameId);
}
