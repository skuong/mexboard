import { CaptureUpdateAction, newElementWith } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import type { DeckSlide } from '../../model/deck';
import { newSlideRect } from '../../model/new-slide-rect';
import { withSlideSettings } from '../../model/slide-settings';
import { copySlideElements } from './copy-slide-elements';

/**
 * Copies a slide right after itself in the deck, placed after the last slide
 * on the canvas, and brings the copy into view. Returns the copy's frame id.
 */
export function duplicateSlide(
	api: ExcalidrawImperativeAPI,
	slides: readonly DeckSlide[],
	frameId: string,
): string | null {
	const scene = api.getSceneElementsIncludingDeleted();
	const rect = newSlideRect(slides[slides.length - 1]?.rect);
	const copies = copySlideElements(scene, frameId, rect, () => crypto.randomUUID());
	const frameCopy = copies[0];
	if (!frameCopy) return null;

	// The copy joins the deck right after its original, so every slide saves its place.
	const order = slides.flatMap((slide) =>
		slide.frameId === frameId ? [slide.frameId, frameCopy.id] : [slide.frameId],
	);
	const orderOf = new Map(order.map((id, index) => [id, index]));
	const withOrder = (element: ExcalidrawElement) => {
		const place = orderOf.get(element.id);
		if (place === undefined) return element;
		return newElementWith(element, { customData: withSlideSettings(element, { order: place }) });
	};

	api.updateScene({
		elements: [...scene, ...copies].map(withOrder),
		appState: { selectedElementIds: { [frameCopy.id]: true } },
		captureUpdate: CaptureUpdateAction.IMMEDIATELY,
	});
	api.scrollToContent(frameCopy, { fitToContent: true, animate: true });
	return frameCopy.id;
}
