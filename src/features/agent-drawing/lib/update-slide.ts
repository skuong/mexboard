import { newElementWith, restoreElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type {
	SlideChanges_Serialize,
	UpdatedSlide_Deserialize,
	UpdateSlideParams_Serialize,
} from '@/bindings';
import { buildDeck, type DeckSlide, isFrameElement } from '@/features/presentation/model/deck';
import {
	type SlideSettings,
	withSlideSettings,
} from '@/features/presentation/model/slide-settings';
import { describeSlide } from './describe/describe-slide';
import { checkRevision, drawingRevision } from './drawing-revision';
import { findSlide } from './find-slide';
import type { DrawingScene } from './scene/drawing-scene';

/** Changes one slide's name or settings, or moves it to another place in the deck. */
export async function updateSlide(
	scene: DrawingScene,
	{ slide: which, changes, ifRevision }: UpdateSlideParams_Serialize,
): Promise<UpdatedSlide_Deserialize> {
	checkRevision(scene.elements, ifRevision);
	const deck = buildDeck(scene.elements);
	const target = findSlide(deck, scene.elements, which);
	const settings = settingChanges(changes);
	const orders = changes.position
		? movedOrder(deck, target, changes.position)
		: new Map<string, number>();

	const updated = scene.elements.map((element) => {
		const order = orders.get(element.id);
		if (element.id === target.frameId && isFrameElement(element)) {
			return newElementWith(element, {
				name: changes.name?.trim() || element.name,
				customData: withSlideSettings(
					element,
					order === undefined ? settings : { ...settings, order },
				),
			});
		}
		if (order === undefined) return element;
		return newElementWith(element, { customData: withSlideSettings(element, { order }) });
	});

	const elements = restoreElements(updated, null);
	const saved = await scene.write(elements);
	return {
		drawing: scene.fileName,
		revision: drawingRevision(elements),
		slide: viewOf(elements, target),
		saved,
	};
}

function settingChanges(changes: SlideChanges_Serialize): Partial<SlideSettings> {
	const settings: Partial<SlideSettings> = {};
	if (changes.notes != null) Object.assign(settings, { notes: changes.notes, richNotes: null });
	if (changes.transition) settings.transition = changes.transition;
	if (changes.transitionMs != null) settings.transitionMs = Math.min(5000, changes.transitionMs);
	if (changes.hidden != null) settings.hidden = changes.hidden;
	return settings;
}

/**
 * Every slide's new place, with the target at `position` (from 1). Moving
 * saves the whole deck's order, as dragging in the slides panel does.
 */
function movedOrder(deck: readonly DeckSlide[], target: DeckSlide, position: number) {
	const order = deck.filter((slide) => slide !== target);
	order.splice(Math.min(Math.max(position, 1), deck.length) - 1, 0, target);
	return new Map(order.map((slide, index) => [slide.frameId, index]));
}

function viewOf(elements: readonly ExcalidrawElement[], target: DeckSlide) {
	const deck = buildDeck(elements);
	const index = deck.findIndex((slide) => slide.frameId === target.frameId);
	const byId = new Map(elements.map((element) => [element.id, element]));
	return describeSlide(deck[index], index + 1, byId);
}
