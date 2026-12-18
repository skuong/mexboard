import { CaptureUpdateAction, convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import type { DeckSlide } from '../../model/deck';
import { newSlideRect } from '../../model/new-slide-rect';
import { withSlideSettings } from '../../model/slide-settings';

/** Adds an empty frame after the last slide, selects it and brings it into view. */
export function addSlide(api: ExcalidrawImperativeAPI, slides: readonly DeckSlide[]) {
	const rect = newSlideRect(slides[slides.length - 1]?.rect);
	const hasSavedOrder = slides.some((slide) => slide.settings.order !== null);
	const [frame] = convertToExcalidrawElements([
		{
			type: 'frame',
			children: [],
			name: `Slide ${slides.length + 1}`,
			...rect,
			// Once the deck has a saved order, a new slide must join it at the end.
			customData: hasSavedOrder ? withSlideSettings({}, { order: slides.length }) : undefined,
		},
	]);
	api.updateScene({
		elements: [...api.getSceneElementsIncludingDeleted(), frame],
		appState: { selectedElementIds: { [frame.id]: true } },
		captureUpdate: CaptureUpdateAction.IMMEDIATELY,
	});
	api.scrollToContent(frame, { fitToContent: true, animate: true });
	return frame.id;
}
