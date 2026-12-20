import { restoreElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles } from '@excalidraw/excalidraw/types';
import type {
	AppliedOutline,
	AppliedSlide,
	ApplyOutlineParams_Serialize,
	OutlineSlide_Serialize,
	SlideChange,
} from '@/bindings';
import { buildDeck } from '@/features/presentation/model/deck';
import { newSlideRect } from '@/features/presentation/model/new-slide-rect';
import { checkRevision, drawingRevision } from '../drawing-revision';
import { DrawingJobFailure } from '../job-failure';
import type { DrawingScene } from '../scene/drawing-scene';
import {
	deleteOutlineParts,
	findOutlineFrame,
	newOutlineFrame,
	outlineFingerprint,
	updatedOutlineFrame,
} from './outline-frame';
import { readOutlinePart } from './outline-part';
import { slideElements } from './slide-elements';

type SlideOutcome = { elements: ExcalidrawElement[]; files: BinaryFiles; change: SlideChange };

/**
 * Makes or updates one slide per outline slide, matched by key. New slides go
 * at the end of the deck; slides already there keep their place.
 */
export async function applyOutline(
	scene: DrawingScene,
	params: ApplyOutlineParams_Serialize,
): Promise<AppliedOutline> {
	checkRevision(scene.elements, params.ifRevision);
	checkKeys(params.outline.slides);
	let elements = [...scene.elements];
	const files: BinaryFiles = {};
	const changes = new Map<string, SlideChange>();
	for (const slide of params.outline.slides) {
		const outcome = await applySlide(elements, slide);
		elements = outcome.elements;
		Object.assign(files, outcome.files);
		changes.set(slide.key, outcome.change);
	}

	const changed = !scene.exists || [...changes.values()].some((change) => change !== 'unchanged');
	const finalElements = changed
		? restoreElements(elements, null, { repairBindings: true })
		: elements;
	const saved = changed ? await scene.write(finalElements, files) : scene.currentSaveState;
	return {
		drawing: scene.fileName,
		revision: drawingRevision(finalElements),
		createdDrawing: !scene.exists,
		slides: numberSlides(finalElements, changes),
		saved,
	};
}

async function applySlide(
	elements: ExcalidrawElement[],
	slide: OutlineSlide_Serialize,
): Promise<SlideOutcome> {
	const existing = findOutlineFrame(elements, slide.key);
	if (existing && readOutlinePart(existing)?.fingerprint === outlineFingerprint(slide)) {
		return { elements, files: {}, change: 'unchanged' };
	}
	if (existing) {
		const frame = updatedOutlineFrame(existing, slide);
		const content = await slideElements(slide, frame.id, frame);
		const kept = deleteOutlineParts(elements, slide.key);
		const frameIndex = kept.findIndex((element) => element.id === frame.id);
		// A frame's own elements sit just below it in z-order.
		kept.splice(frameIndex, 1, ...content.elements, frame);
		return { elements: kept, files: content.files, change: 'updated' };
	}
	const deck = buildDeck(elements);
	const hasSavedOrder = deck.some((deckSlide) => deckSlide.settings.order !== null);
	const rect = newSlideRect(deck[deck.length - 1]?.rect);
	const frame = newOutlineFrame(slide, rect, hasSavedOrder ? deck.length : null);
	const content = await slideElements(slide, frame.id, rect);
	return {
		elements: [...elements, ...content.elements, frame],
		files: content.files,
		change: 'created',
	};
}

function checkKeys(slides: readonly OutlineSlide_Serialize[]) {
	const seen = new Set<string>();
	for (const { key } of slides) {
		if (!key.trim())
			throw new DrawingJobFailure('invalidRequest', 'Every outline slide needs a key.');
		if (seen.has(key)) {
			throw new DrawingJobFailure('invalidRequest', `Two outline slides share the key "${key}".`);
		}
		seen.add(key);
	}
}

function numberSlides(
	elements: readonly ExcalidrawElement[],
	changes: Map<string, SlideChange>,
): AppliedSlide[] {
	const deck = buildDeck(elements);
	return [...changes].map(([key, change]) => {
		const index = deck.findIndex((slide) => slide.frameId === findOutlineFrame(elements, key)?.id);
		return { key, change, number: index + 1 };
	});
}
