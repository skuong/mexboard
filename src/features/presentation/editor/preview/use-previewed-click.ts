import { useSlidePreviewStore } from './slide-preview-store';

/** The click of the slide playing in the preview right now, or null when the slide isn't previewing. */
export function usePreviewedClick(frameId: string): number | null {
	return useSlidePreviewStore((state) => {
		const preview = state.preview;
		if (!preview?.show || preview.frameId !== frameId) return null;
		const slideIndex = preview.show.slides.findIndex((slide) => slide.frameId === frameId);
		return preview.position.slideIndex === slideIndex ? preview.position.clickIndex : null;
	});
}
