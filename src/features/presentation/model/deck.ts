import type {
	ExcalidrawElement,
	ExcalidrawFrameLikeElement,
} from '@excalidraw/excalidraw/element/types';
import { type BuildStep, readBuildStep } from './build-step';
import { type SlideClick, toSlideClicks, type UntimedStep } from './slide-clicks';
import { sortSlideFrames } from './slide-order';
import { readSlideSettings, type SlideSettings } from './slide-settings';

export type SceneRect = { x: number; y: number; width: number; height: number };

export type DeckSlide = {
	frameId: string;
	name: string;
	rect: SceneRect;
	settings: SlideSettings;
	clicks: SlideClick[];
	/** Every element inside the frame, in z-order. */
	elementIds: string[];
};

export function isFrameElement(element: ExcalidrawElement): element is ExcalidrawFrameLikeElement {
	return element.type === 'frame' || element.type === 'magicframe';
}

/** Turns the scene into slides, one per frame, in deck order. Hidden slides are included. */
export function buildDeck(elements: readonly ExcalidrawElement[]): DeckSlide[] {
	const visible = elements.filter((element) => !element.isDeleted);
	const byId = new Map(visible.map((element) => [element.id, element]));
	const frames = sortSlideFrames(visible.filter(isFrameElement));

	return frames.map((frame, index) => {
		const children = visible.filter((element) => element.frameId === frame.id);
		return {
			frameId: frame.id,
			name: frame.name?.trim() || `Slide ${index + 1}`,
			rect: { x: frame.x, y: frame.y, width: frame.width, height: frame.height },
			settings: readSlideSettings(frame),
			clicks: toSlideClicks(groupSteps(children, byId)),
			elementIds: children.map((element) => element.id),
		};
	});
}

/**
 * The animation an element plays: its own, or for a label inside a shape,
 * the shape's, so the label moves with it.
 */
export function effectiveBuildStep(
	element: ExcalidrawElement,
	byId: ReadonlyMap<string, ExcalidrawElement>,
): BuildStep | null {
	const own = readBuildStep(element);
	if (own || element.type !== 'text' || !element.containerId) return own;
	const container = byId.get(element.containerId);
	return container ? readBuildStep(container) : null;
}

function groupSteps(
	children: readonly ExcalidrawElement[],
	byId: ReadonlyMap<string, ExcalidrawElement>,
): UntimedStep[] {
	const groups = new Map<string, UntimedStep>();
	for (const element of children) {
		const step = effectiveBuildStep(element, byId);
		if (!step) continue;
		const group = groups.get(step.id);
		if (group) group.elementIds.push(element.id);
		else groups.set(step.id, { step, elementIds: [element.id] });
	}
	// Map keeps first-seen order, which breaks ties between equal orders.
	return [...groups.values()].sort((a, b) => a.step.order - b.step.order);
}
