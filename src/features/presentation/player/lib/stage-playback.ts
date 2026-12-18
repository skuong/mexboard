import type { DeckSlide } from '../../model/deck';
import type { DeckPosition } from '../../model/deck-position';
import { stepVisibilities } from '../../model/step-visibility';
import type { StageCamera } from './stage-camera';
import { playClick, settleLayers } from './stage-layers';

export type StagePlayback = {
	/**
	 * Moves the stage to a position. One step forward plays that click; arriving
	 * on a slide plays its transition and then its automatic steps; any other move,
	 * such as going back, shows the new position at once. With `animated` false,
	 * every move shows its position at once, as in a preview.
	 */
	moveTo: (position: DeckPosition, animated: boolean) => void;
};

/** Plays a deck on a stage's world node. Shared by the app and exported web pages. */
export function createStagePlayback(
	getWorld: () => HTMLElement | null,
	camera: StageCamera,
	slides: readonly DeckSlide[],
): StagePlayback {
	let previous: DeckPosition | null = null;
	// Each move bumps this, so a transition that ends late doesn't play an old slide's steps.
	let run = 0;

	const moveTo = (position: DeckPosition, animated: boolean) => {
		const world = getWorld();
		const slide = slides[position.slideIndex];
		if (!world || !slide) return;
		const from = previous;
		previous = position;
		const thisRun = ++run;

		if (!animated || !from) {
			settleLayers(world, stepVisibilities(slides, position));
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
		if (sameSlide) return;

		void transitionTo(camera, slide).then(() => {
			if (arrivingAtStart && thisRun === run) playClick(world, slide, 0);
		});
	};

	return { moveTo };
}

function transitionTo(camera: StageCamera, slide: DeckSlide): Promise<void> {
	const { transition, transitionMs } = slide.settings;
	if (transition === 'fly') return camera.flyTo(slide.rect, transitionMs);
	if (transition === 'fade') return camera.fadeTo(slide.rect, transitionMs);
	camera.jumpTo(slide.rect);
	return Promise.resolve();
}
