import { useMemo } from 'react';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { selectedSlideId } from '../lib/selection-target';

/** The slide being worked on: the selection's slide, else the one last picked, else the first. */
export function useCurrentSlide(): DeckSlide | null {
	const slides = usePresentationEditorStore((state) => state.slides);
	const elements = usePresentationEditorStore((state) => state.elements);
	const selectedIds = usePresentationEditorStore((state) => state.selectedElementIds);
	const pickedSlideId = usePresentationEditorStore((state) => state.pickedSlideId);

	return useMemo(() => {
		const id = selectedSlideId(selectedIds, elements, slides) ?? pickedSlideId;
		return slides.find((slide) => slide.frameId === id) ?? slides[0] ?? null;
	}, [slides, elements, selectedIds, pickedSlideId]);
}
