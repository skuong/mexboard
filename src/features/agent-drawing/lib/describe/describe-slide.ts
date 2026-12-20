import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { SlideView_Deserialize } from '@/bindings';
import type { DeckSlide } from '@/features/presentation/model/deck';
import { readOutlinePart } from '../outline/outline-part';

/** A slide as an agent reads it: its outline parts, other text and settings. */
export function describeSlide(
	slide: DeckSlide,
	number: number,
	byId: ReadonlyMap<string, ExcalidrawElement>,
): SlideView_Deserialize {
	const frame = byId.get(slide.frameId);
	const outline = frame ? readOutlinePart(frame) : null;
	const view: SlideView_Deserialize = {
		number,
		name: slide.name,
		key: outline?.slideKey ?? null,
		layout: outline?.layout ?? null,
		diagram: outline?.diagram ?? null,
		title: null,
		subtitle: null,
		bullets: [],
		otherText: [],
		notes: slide.settings.notes,
		transition: slide.settings.transition,
		transitionMs: slide.settings.transitionMs,
		hidden: slide.settings.hidden,
		// The first click plays by itself when the slide appears.
		clicks: Math.max(0, slide.clicks.length - 1),
		elementCount: slide.elementIds.length,
	};
	for (const id of slide.elementIds) {
		const element = byId.get(id);
		if (element?.type !== 'text') continue;
		const part = readOutlinePart(element);
		const role = outline && part?.slideKey === outline.slideKey ? part.role : null;
		const text = element.originalText || element.text;
		if (role === 'title') view.title = unwrap(text);
		else if (role === 'subtitle') view.subtitle = unwrap(text);
		else if (role === 'bullet') view.bullets?.push(unwrap(text.replace(/^•\s*/, '')));
		else if (role !== 'diagram') view.otherText?.push(text);
	}
	return view;
}

/** Joins the lines Mexboard broke the text into. */
function unwrap(text: string): string {
	return text.replace(/\n\s*/g, ' ').trim();
}
