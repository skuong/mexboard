import { useSlidePreviewStore } from './slide-preview-store';

export function usePreviewedClick(frameId: string): number | null {
	return useSlidePreviewStore((state) => {
		const preview = state.preview;
		if (!preview?.show || preview.frameId !== frameId) return null;
		const slideIndex = preview.show.slides.findIndex((slide) => slide.frameId === frameId);
		return preview.position.slideIndex === slideIndex ? preview.position.clickIndex : null;
	});
}
