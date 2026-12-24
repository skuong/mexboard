import { useEffect } from 'react';
import { findCurrentSlideId, isShowingEnough } from '../../model/current-slide';
import {
	type EditorViewport,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';
import { measureCanvasOffsets } from '../lib/editor-ui-offsets';
import { selectedSlideId } from '../lib/selection-target';

/**
 * The longest a picked slide waits for the camera. On a busy computer the
 * glide can take far longer than it should, so the pick waits until the slide
 * shows rather than for a fixed glide time, but not forever.
 */
const LONGEST_GLIDE_MS = 3000;

type EditorState = ReturnType<typeof usePresentationEditorStore.getState>;

/**
 * Works out the current slide once a frame, when the deck, the selection, the
 * view or the pick changes, so the slide rail, the panel and the slide bar
 * read one answer instead of each measuring the canvas while you draw.
 */
export function useCurrentSlideTracking() {
	useEffect(() => {
		let pendingFrame: number | null = null;
		let giveUpTimer: number | undefined;
		/** When the pick whose slide has come into view was made. */
		let arrivedPickAt = 0;

		const update = () => {
			pendingFrame = null;
			const state = usePresentationEditorStore.getState();
			const view = visibleScene(state.viewport);
			const picked = state.slides.find((slide) => slide.frameId === state.pickedSlideId);
			if (picked && isShowingEnough(picked.rect, view)) arrivedPickAt = state.pickedAt;
			const found = findCurrentSlideId({
				slides: state.slides,
				selectedSlideId: selectedSlideId(state.selectedElementIds, state.elements, state.slides),
				pickedSlideId: state.pickedSlideId,
				pickIsOnItsWay:
					state.pickedAt !== arrivedPickAt && Date.now() - state.pickedAt < LONGEST_GLIDE_MS,
				view,
			});
			if (found !== state.currentSlideId) state.setCurrentSlideId(found);
		};
		const scheduleUpdate = () => {
			if (pendingFrame === null) pendingFrame = requestAnimationFrame(update);
		};
		const stopWatching = usePresentationEditorStore.subscribe((state, previous) => {
			if (state.pickedAt !== previous.pickedAt) {
				window.clearTimeout(giveUpTimer);
				giveUpTimer = window.setTimeout(scheduleUpdate, LONGEST_GLIDE_MS);
			}
			if (affectsCurrentSlide(state, previous)) scheduleUpdate();
		});
		scheduleUpdate();
		return () => {
			stopWatching();
			window.clearTimeout(giveUpTimer);
			if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
		};
	}, []);
}

function affectsCurrentSlide(state: EditorState, previous: EditorState) {
	return (
		state.slides !== previous.slides ||
		state.selectedElementIds !== previous.selectedElementIds ||
		state.viewport !== previous.viewport ||
		state.pickedAt !== previous.pickedAt
	);
}

/** The part of the canvas that no panel covers, in scene coordinates. */
function visibleScene({ scrollX, scrollY, zoom, width, height }: EditorViewport) {
	const offsets = measureCanvasOffsets(width);
	return {
		x: offsets.left / zoom - scrollX,
		y: offsets.top / zoom - scrollY,
		width: Math.max(width - offsets.left - offsets.right, 1) / zoom,
		height: Math.max(height - offsets.top - offsets.bottom, 1) / zoom,
	};
}
