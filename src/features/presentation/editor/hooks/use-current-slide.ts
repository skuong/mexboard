import { useMemo } from 'react';
import type { DeckSlide } from '../../model/deck';
import { slideInView } from '../../model/slide-in-view';
import {
	type EditorViewport,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';
import { measureCanvasOffsets } from '../lib/editor-ui-offsets';
import { selectedSlideId } from '../lib/selection-target';

/** How long a picked slide stays current while the camera glides to it. */
const CAMERA_GLIDE_MS = 700;

/**
 * The slide being worked on: the selection's slide, else the one just picked,
 * else the one the view is on, else the one last picked, else the first.
 */
export function useCurrentSlide(): DeckSlide | null {
	const slides = usePresentationEditorStore((state) => state.slides);
	const elements = usePresentationEditorStore((state) => state.elements);
	const selectedIds = usePresentationEditorStore((state) => state.selectedElementIds);
	const pickedSlideId = usePresentationEditorStore((state) => state.pickedSlideId);
	const pickedAt = usePresentationEditorStore((state) => state.pickedAt);
	const viewport = usePresentationEditorStore((state) => state.viewport);

	return useMemo(() => {
		const byId = (id: string | null) => slides.find((slide) => slide.frameId === id) ?? null;
		const justPicked = Date.now() - pickedAt < CAMERA_GLIDE_MS ? byId(pickedSlideId) : null;
		return (
			byId(selectedSlideId(selectedIds, elements, slides)) ??
			justPicked ??
			slideInView(slides, visibleScene(viewport)) ??
			byId(pickedSlideId) ??
			slides[0] ??
			null
		);
	}, [slides, elements, selectedIds, pickedSlideId, pickedAt, viewport]);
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
