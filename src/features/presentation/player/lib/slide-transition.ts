import type { DeckSlide } from '../../model/deck';
import type { MorphPair } from '../../model/morph-pairs';
import { overlaps, overviewRect } from './camera';
import { transitionCurve } from './easing-curve';
import { playMorph } from './morph-transition';
import type { SlidesOnStage } from './slides-on-stage';
import type { StageCamera } from './stage-camera';

export type SlideTransitionRun = {
	finished: Promise<void>;
	cancel: () => void;
};

type TransitionOptions = {
	world: HTMLElement;
	camera: StageCamera;
	slidesOnStage: SlidesOnStage;
	slides: readonly DeckSlide[];
	from: DeckSlide;
	to: DeckSlide;
	morphPairs: readonly MorphPair[];
};

export function playSlideTransition({
	world,
	camera,
	slidesOnStage,
	slides,
	from,
	to,
	morphPairs,
}: TransitionOptions): SlideTransitionRun {
	const { transition, transitionMs } = to.settings;
	const motion = { durationMs: transitionMs, curve: transitionCurve(to.settings) };
	const cameraMove = (finished: Promise<void>) => ({ finished, cancel: () => {} });
	const showOnlyNewSlide = () => slidesOnStage.keepOnly(to);
	switch (transition) {
		case 'fly':
			slidesOnStage.add(slidesSeenBetween(slides, from, to));
			return cameraMove(camera.flyTo(to.rect, motion));
		case 'zoom':
			slidesOnStage.add(slidesSeenBetween(slides, from, to));
			return cameraMove(camera.zoomTo(to.rect, motion));
		case 'fade':
			return cameraMove(camera.fadeTo(to.rect, motion, showOnlyNewSlide));
		case 'morph': {
			camera.jumpTo(to.rect);
			slidesOnStage.add([from, to]);
			const morph = playMorph(world, from, to, morphPairs, motion);
			showOnlyNewSlide();
			return morph;
		}
		case 'cut':
			camera.jumpTo(to.rect);
			showOnlyNewSlide();
			return cameraMove(Promise.resolve());
	}
}

function slidesSeenBetween(slides: readonly DeckSlide[], from: DeckSlide, to: DeckSlide) {
	const overview = overviewRect(from.rect, to.rect);
	return slides.filter((slide) => overlaps(slide.rect, overview));
}
