import type { DeckSlide } from '../../model/deck';
import type { DeckPosition } from '../../model/deck-position';
import type { MorphPlans } from '../../model/morph-pairs';
import { stepVisibilities } from '../../model/step-visibility';
import { playSlideTransition, type SlideTransitionRun } from './slide-transition';
import { createSlidesOnStage } from './slides-on-stage';
import type { StageCamera } from './stage-camera';
import { playClick, settleLayers } from './stage-layers';

export type StagePlayback = {
	moveTo: (position: DeckPosition, animated: boolean) => void;
};

export function createStagePlayback(
	getWorld: () => HTMLElement | null,
	camera: StageCamera,
	slides: readonly DeckSlide[],
	morphs: MorphPlans = {},
): StagePlayback {
	const slidesOnStage = createSlidesOnStage(getWorld);
	let previous: DeckPosition | null = null;
	let transition: SlideTransitionRun | null = null;
	let latestMove = 0;

	const moveTo = (position: DeckPosition, animated: boolean) => {
		const world = getWorld();
		const slide = slides[position.slideIndex];
		if (!world || !slide) return;
		const from = previous;
		previous = position;
		const thisMove = ++latestMove;
		transition?.cancel();
		transition = null;

		if (!animated || !from) {
			settleLayers(world, stepVisibilities(slides, position));
			slidesOnStage.keepOnly(slide);
			camera.jumpTo(slide.rect);
			return;
		}
		const sameSlide = from.slideIndex === position.slideIndex;
		if (sameSlide && position.clickIndex === from.clickIndex + 1) {
			settleLayers(world, stepVisibilities(slides, from));
			playClick(world, slide, position.clickIndex);
			return;
		}
		const arrivingAtStart = !sameSlide && position.clickIndex === 0;
		const settled = arrivingAtStart ? { ...position, clickIndex: -1 } : position;
		settleLayers(world, stepVisibilities(slides, settled));
		const fromSlide = slides[from.slideIndex];
		if (sameSlide || !fromSlide) return;

		const morphPairs = morphs[slide.frameId] ?? [];
		transition = playSlideTransition({
			world,
			camera,
			slidesOnStage,
			slides,
			from: fromSlide,
			to: slide,
			morphPairs,
		});
		void transition.finished.then(() => {
			if (thisMove !== latestMove) return;
			slidesOnStage.keepOnly(slide);
			if (arrivingAtStart) playClick(world, slide, 0);
		});
	};

	return { moveTo };
}
