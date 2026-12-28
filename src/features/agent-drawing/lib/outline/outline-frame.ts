import { convertToExcalidrawElements, newElementWith } from '@excalidraw/excalidraw';
import type {
	ExcalidrawElement,
	ExcalidrawFrameLikeElement,
} from '@excalidraw/excalidraw/element/types';
import type { OutlineSlide_Serialize } from '@/bindings';
import { isFrameElement, type SceneRect } from '@/features/presentation/model/deck';
import {
	type SlideSettings,
	withSlideSettings,
} from '@/features/presentation/model/slide-settings';
import { readOutlinePart, withOutlinePart } from './outline-part';
import { slideLayout } from './slide-layout';

/** A slide as an outline describes it, with the fingerprint that tells whether it changed. */
export type SlideOutline = { slide: OutlineSlide_Serialize; fingerprint: string };

export function findOutlineFrame(
	elements: readonly ExcalidrawElement[],
	slideKey: string,
): ExcalidrawFrameLikeElement | null {
	const frame = elements.find((element) => {
		if (element.isDeleted || !isFrameElement(element)) return false;
		const part = readOutlinePart(element);
		return part?.role === 'slide' && part.slideKey === slideKey;
	});
	return (frame as ExcalidrawFrameLikeElement | undefined) ?? null;
}

function frameFields(
	frame: { customData?: Record<string, unknown> },
	{ slide, fingerprint }: SlideOutline,
	order: number | null,
) {
	const settings: Partial<SlideSettings> = {};
	if (slide.notes != null) Object.assign(settings, { notes: slide.notes, richNotes: null });
	if (slide.transition) settings.transition = slide.transition;
	if (slide.hidden != null) settings.hidden = slide.hidden;
	if (order !== null) settings.order = order;
	const customData = withOutlinePart(
		{ customData: withSlideSettings(frame, settings) },
		{
			slideKey: slide.key,
			role: 'slide',
			layout: slideLayout(slide),
			diagram: slide.diagram ?? undefined,
			fingerprint,
		},
	);
	return { name: slide.title?.trim() || slide.key, customData };
}

/** A new, empty frame for the slide. `order` is set when the deck keeps a saved order. */
export function newOutlineFrame(outline: SlideOutline, rect: SceneRect, order: number | null) {
	const [frame] = convertToExcalidrawElements([
		{ type: 'frame', children: [], ...rect, ...frameFields({}, outline, order) },
	]);
	return frame as ExcalidrawFrameLikeElement;
}

export function updatedOutlineFrame(frame: ExcalidrawFrameLikeElement, outline: SlideOutline) {
	return newElementWith(frame, frameFields(frame, outline, null));
}

/** Marks what an outline made inside the slide as deleted, leaving a person's own drawing. */
export function deleteOutlineParts(
	elements: readonly ExcalidrawElement[],
	slideKey: string,
): ExcalidrawElement[] {
	return elements.map((element) => {
		const part = readOutlinePart(element);
		if (element.isDeleted || part?.slideKey !== slideKey || part.role === 'slide') return element;
		return newElementWith(element, { isDeleted: true });
	});
}
