import { type RefObject, useLayoutEffect, useRef } from 'react';
import type { DeckSlide } from '../../model/deck';
import type { DeckPosition } from '../../model/deck-position';
import { stepVisibilities } from '../../model/step-visibility';
import { playClick, settleLayers } from '../lib/stage-layers';
import type { Camera } from './use-camera';

type StagePlayback = {
	world: RefObject<HTMLDivElement | null>;
	camera: Camera;
	slides: readonly DeckSlide[];
	position: DeckPosition;
	/** False shows each position as it ends, with no motion, as in a preview. */
	animated: boolean;
};

/**
 * Moves the stage to a new position. One step forward plays that click; arriving
 * on a slide plays its transition and then its automatic steps; any other move,
 * such as going back, shows the new position at once.
 */
export function useStagePlayback({ world, camera, slides, position, animated }: StagePlayback) {
	const previousPosition = useRef<DeckPosition | null>(null);
	const run = useRef(0);
	const { slideIndex, clickIndex } = position;

	useLayoutEffect(() => {
		const stage = world.current;
		const slide = slides[slideIndex];
		if (!stage || !slide) return;
		const current = { slideIndex, clickIndex };
		const previous = previousPosition.current;
		previousPosition.current = current;
		const thisRun = ++run.current;

		if (!animated || !previous) {
			settleLayers(stage, stepVisibilities(slides, current));
			camera.jumpTo(slide.rect);
			return;
		}
		const sameSlide = previous.slideIndex === slideIndex;
		if (sameSlide && clickIndex === previous.clickIndex + 1) {
			settleLayers(stage, stepVisibilities(slides, previous));
			playClick(stage, slide, clickIndex);
			return;
		}
		const arrivingAtStart = !sameSlide && clickIndex === 0;
		settleLayers(
			stage,
			stepVisibilities(slides, arrivingAtStart ? { slideIndex, clickIndex: -1 } : current),
		);
		if (sameSlide) return;

		const { transition, transitionMs } = slide.settings;
		const moved =
			transition === 'fly'
				? camera.flyTo(slide.rect, transitionMs)
				: transition === 'fade'
					? camera.fadeTo(slide.rect, transitionMs)
					: Promise.resolve(camera.jumpTo(slide.rect));
		void moved.then(() => {
			if (arrivingAtStart && thisRun === run.current) playClick(stage, slide, 0);
		});
	}, [world, camera, slides, slideIndex, clickIndex, animated]);
}
