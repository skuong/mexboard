import { useMemo } from 'react';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';

/** The slide being worked on, as useCurrentSlideTracking last found it. */
export function useCurrentSlide(): DeckSlide | null {
	const slides = usePresentationEditorStore((state) => state.slides);
	const currentSlideId = usePresentationEditorStore((state) => state.currentSlideId);
	return useMemo(
		() => slides.find((slide) => slide.frameId === currentSlideId) ?? null,
		[slides, currentSlideId],
	);
}
