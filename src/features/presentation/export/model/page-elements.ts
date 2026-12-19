import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { type DeckSlide, effectiveBuildStep } from '../../model/deck';
import { stepVisibilities, VISIBILITY_OPACITY } from '../../model/step-visibility';
import type { ExportPage } from './export-pages';

/**
 * What a page shows: the slide's frame and the shapes in it as they look at
 * the page's click. Shapes still to come or gone are left out; dimmed shapes
 * are drawn fainter.
 */
export function pageElements(
	elements: readonly ExcalidrawElement[],
	slides: readonly DeckSlide[],
	page: ExportPage,
): ExcalidrawElement[] {
	const byId = new Map(elements.map((element) => [element.id, element]));
	const visibilityOfStep = new Map(
		stepVisibilities(slides, page.position)
			.filter((state) => state.frameId === page.slide.frameId)
			.map((state) => [state.stepId, state.visibility]),
	);
	const frame = byId.get(page.slide.frameId);
	const shown: ExcalidrawElement[] = frame ? [frame] : [];

	for (const id of page.slide.elementIds) {
		const element = byId.get(id);
		if (!element) continue;
		const step = effectiveBuildStep(element, byId);
		const visibility = step ? (visibilityOfStep.get(step.id) ?? 'visible') : 'visible';
		if (visibility === 'hidden') continue;
		const opacity = element.opacity * VISIBILITY_OPACITY[visibility];
		shown.push(opacity === element.opacity ? element : { ...element, opacity });
	}
	return shown;
}
