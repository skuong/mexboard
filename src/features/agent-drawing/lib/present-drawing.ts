import type { PresentParams } from '@/bindings';
import {
	startPresentation,
	startRehearsal,
} from '@/features/presentation/editor/lib/start-presentation';
import { buildDeck } from '@/features/presentation/model/deck';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { findSlide } from './find-slide';
import { DrawingJobFailure } from './job-failure';

/** Presents or rehearses the drawing the Draw window shows, as its Present menu does. */
export async function presentDrawing({ slide, rehearse }: PresentParams): Promise<void> {
	const api = usePresentationEditorStore.getState().api;
	if (!api) throw new DrawingJobFailure('internal', "The Draw window isn't ready to present.");
	const elements = api.getSceneElementsIncludingDeleted();
	const deck = buildDeck(elements);
	if (deck.length === 0) {
		throw new DrawingJobFailure(
			'slideNotFound',
			'The drawing has no slides to present.',
			'Add slides first.',
		);
	}
	if (rehearse) {
		await startRehearsal(api);
		return;
	}
	const startFrameId = slide ? findSlide(deck, elements, slide).frameId : null;
	await startPresentation(api, startFrameId);
}
