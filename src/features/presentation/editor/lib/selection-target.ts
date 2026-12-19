import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { type BuildStep, readBuildStep } from '../../model/build-step';
import { type DeckSlide, isFrameElement } from '../../model/deck';

/** What the Animate tab can do with the current selection. */
export type SelectionTarget =
	| { kind: 'none' }
	| { kind: 'outsideSlide' }
	| { kind: 'elements'; slide: DeckSlide; elementIds: string[]; step: BuildStep | null }
	| { kind: 'mixed'; slide: DeckSlide; elementIds: string[] }
	/** One shape on each of two slides, which can be paired for Morph. */
	| { kind: 'morphPair'; earlier: MorphEnd; later: MorphEnd };

/** One shape of a hand-made Morph pair, with the slide it sits on. */
export type MorphEnd = { element: ExcalidrawElement; slide: DeckSlide; slideIndex: number };

export function selectionTarget(
	selectedIds: readonly string[],
	elements: readonly ExcalidrawElement[],
	slides: readonly DeckSlide[],
): SelectionTarget {
	const byId = new Map(elements.map((element) => [element.id, element]));
	const selectedIdSet = new Set(selectedIds);
	// A label goes with its shape, so it counts only when selected without it.
	const selected = selectedIds
		.map((id) => byId.get(id))
		.filter((element): element is ExcalidrawElement => !!element && !isFrameElement(element))
		.filter((element) => !isLabelOfSelectedShape(element, selectedIdSet));
	if (selected.length === 0) return { kind: 'none' };

	const frameIds = new Set(selected.map((element) => element.frameId));
	const slide = slides.find((candidate) => frameIds.has(candidate.frameId));
	if (selected.length === 2 && frameIds.size === 2) {
		const pair = morphPairTarget(selected, slides);
		if (pair) return pair;
	}
	if (frameIds.size !== 1 || !slide) return { kind: 'outsideSlide' };

	const elementIds = selected.map((element) => element.id);
	const stepIds = new Set(selected.map((element) => readBuildStep(element)?.id ?? null));
	if (stepIds.size > 1) return { kind: 'mixed', slide, elementIds };
	return { kind: 'elements', slide, elementIds, step: readBuildStep(selected[0]) };
}

/** The slide the selection sits in: a selected frame, or the frame of a selected shape. */
export function selectedSlideId(
	selectedIds: readonly string[],
	elements: readonly ExcalidrawElement[],
	slides: readonly DeckSlide[],
): string | null {
	const byId = new Map(elements.map((element) => [element.id, element]));
	const slideIds = new Set(slides.map((slide) => slide.frameId));
	for (const id of selectedIds) {
		const element = byId.get(id);
		if (!element) continue;
		const frameId = isFrameElement(element) ? element.id : element.frameId;
		if (frameId && slideIds.has(frameId)) return frameId;
	}
	return null;
}

function isLabelOfSelectedShape(element: ExcalidrawElement, selectedIds: ReadonlySet<string>) {
	return element.type === 'text' && !!element.containerId && selectedIds.has(element.containerId);
}

function morphPairTarget(
	selected: readonly ExcalidrawElement[],
	slides: readonly DeckSlide[],
): SelectionTarget | null {
	const ends = selected.flatMap((element) => {
		const slideIndex = slides.findIndex((slide) => slide.frameId === element.frameId);
		return slideIndex < 0 ? [] : [{ element, slide: slides[slideIndex], slideIndex }];
	});
	if (ends.length !== 2) return null;
	const [earlier, later] = ends.sort((a, b) => a.slideIndex - b.slideIndex);
	return { kind: 'morphPair', earlier, later };
}
