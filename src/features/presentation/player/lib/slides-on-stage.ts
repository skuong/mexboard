import type { DeckSlide } from '../../model/deck';

export type SlidesOnStage = {
	add: (slides: readonly DeckSlide[]) => void;
	keepOnly: (slide: DeckSlide) => void;
};

export function createSlidesOnStage(getWorld: () => HTMLElement | null): SlidesOnStage {
	let frameIds: ReadonlySet<string> = new Set();

	const show = (shownFrameIds: ReadonlySet<string>) => {
		frameIds = shownFrameIds;
		for (const layer of getWorld()?.querySelectorAll<HTMLElement>('[data-frame-id]') ?? []) {
			const onStage = frameIds.has(layer.dataset.frameId ?? '');
			layer.style.visibility = onStage ? '' : 'hidden';
			layer.style.willChange = onStage && layer.dataset.stepId ? 'opacity' : '';
		}
	};

	return {
		add: (slides) => show(new Set([...frameIds, ...slides.map((slide) => slide.frameId)])),
		keepOnly: (slide) => show(new Set([slide.frameId])),
	};
}
