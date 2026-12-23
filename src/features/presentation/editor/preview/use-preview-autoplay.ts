import { useEffect } from 'react';
import { lastClickIndex } from '../../model/deck-position';
import { stepPreview } from './preview-control';
import { useSlidePreviewStore } from './slide-preview-store';

/** How long each click shows before the next plays by itself. */
const CLICK_INTERVAL_MS = 1400;

/** Plays the previewed slide's clicks one after another, until its last click. */
export function usePreviewAutoplay() {
	const preview = useSlidePreviewStore((state) => state.preview);

	useEffect(() => {
		if (!preview?.show || !preview.autoPlaying) return;
		const slideIndex = preview.show.slides.findIndex((slide) => slide.frameId === preview.frameId);
		const slide = preview.show.slides[slideIndex];
		const onSlide = preview.position.slideIndex === slideIndex;
		if (!slide || !onSlide || preview.position.clickIndex >= lastClickIndex(slide)) return;
		const timer = window.setTimeout(() => stepPreview(1), CLICK_INTERVAL_MS);
		return () => window.clearTimeout(timer);
	}, [preview]);
}
