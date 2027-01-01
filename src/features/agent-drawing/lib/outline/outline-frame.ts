import { convertToExcalidrawElements, newElementWith } from '@excalidraw/excalidraw';
import type {
	ExcalidrawElement,
	ExcalidrawFrameLikeElement,
} from '@excalidraw/excalidraw/element/types';
import type { OutlineSlide_Serialize, SlideTheme } from '@/bindings';
import { isFrameElement, type SceneRect } from '@/features/presentation/model/deck';
import {
	type SlideSettings,
	withSlideSettings,
} from '@/features/presentation/model/slide-settings';
import { readOutlinePart, withOutlinePart } from './outline-part';
import { slideLayout } from './slide-layout';

export type SlideOutline = {
	slide: OutlineSlide_Serialize;
	theme: SlideTheme;
	fingerprint: string;
};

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
	{ slide, theme, fingerprint }: SlideOutline,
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
			theme,
			diagram: slide.diagram ?? undefined,
			fingerprint,
			outlineEntry: slide,
		},
	);
	return { name: slide.title?.trim() || slide.key, customData };
}

export function newOutlineFrame(outline: SlideOutline, rect: SceneRect, order: number | null) {
	const [frame] = convertToExcalidrawElements([
		{ type: 'frame', children: [], ...rect, ...frameFields({}, outline, order) },
	]);
	return { ...(frame as ExcalidrawFrameLikeElement), ...rect };
}

export function updatedOutlineFrame(frame: ExcalidrawFrameLikeElement, outline: SlideOutline) {
	return newElementWith(frame, frameFields(frame, outline, null));
}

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
